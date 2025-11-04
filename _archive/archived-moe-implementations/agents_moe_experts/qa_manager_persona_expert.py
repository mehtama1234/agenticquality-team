"""
QA Manager Persona Expert - First MOE Component
===============================================

This is the foundational expert that acts as the "QA Manager" persona from our guideline intelligence pipeline.
Extracts quality-focused requirements and validation criteria from guidelines.

Based on backend-main pipeline: 01_extraction/qa_manager_persona.py
Enhanced with contract compliance and real project learnings.
"""

from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass
import re
import json
from datetime import datetime

from ..contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..reasoning.meta_reasoning import MetaReasoningEngine, ReasoningTracker


@dataclass
class QualityRequirement:
    """Represents a quality requirement extracted by QA Manager"""
    requirement_id: str
    category: str  # accuracy, consistency, completeness, compliance
    description: str
    threshold: Optional[float]
    validation_method: str
    criticality: str  # high, medium, low
    source_text: str
    confidence: float


class QAManagerPersonaExpertForGuidelineQualityExtraction(AgentContract):
    """
    QA Manager Persona Expert - Extracts quality requirements from guidelines

    This expert simulates a QA Manager's perspective when analyzing annotation guidelines,
    focusing on:
    - Quality thresholds and metrics
    - Validation criteria and methods
    - Review processes and checkpoints
    - Error detection and prevention
    - Team performance standards
    """

    def __init__(self):
        super().__init__()
        self.agent_type = "QA_Manager_Persona_Expert"
        self.capabilities = [
            "quality_requirements_extraction",
            "validation_criteria_detection",
            "review_process_identification",
            "performance_standards_analysis",
            "error_prevention_planning"
        ]
        self.input_types = ["pdf_guideline", "text_guideline", "word_document"]
        self.output_types = ["quality_requirements", "validation_criteria", "review_checkpoints"]

        # QA Manager specific patterns from real projects
        self.qa_patterns = {
            "accuracy_patterns": [
                r"accuracy.*?(\d+(?:\.\d+)?%)",
                r"correct.*?(\d+(?:\.\d+)?%)",
                r"error.*?rate.*?(\d+(?:\.\d+)?%)",
                r"precision.*?(\d+(?:\.\d+)?%)"
            ],
            "review_patterns": [
                r"review.*?by.*?(supervisor|manager|expert|qa)",
                r"validate.*?before.*?(submission|delivery|completion)",
                r"double.*?check",
                r"quality.*?assurance.*?process"
            ],
            "threshold_patterns": [
                r"minimum.*?(\d+(?:\.\d+)?%)",
                r"at least.*?(\d+(?:\.\d+)?%)",
                r"no.*?more.*?than.*?(\d+(?:\.\d+)?)",
                r"target.*?(\d+(?:\.\d+)?%)"
            ],
            "validation_patterns": [
                r"must.*?(validate|verify|check|confirm)",
                r"ensure.*?that",
                r"verify.*?against",
                r"cross.*?reference"
            ]
        }

        # From project analysis: common quality categories
        self.quality_categories = {
            "format_validation": {"weight": 0.6, "common_errors": ["json_syntax", "field_missing"]},
            "entity_accuracy": {"weight": 0.4, "common_errors": ["character_actor_confusion"]},
            "intent_preservation": {"weight": 0.25, "common_errors": ["meaning_loss", "context_shift"]},
            "domain_compliance": {"weight": 0.8, "common_errors": ["terminology", "standards"]},
            "business_logic": {"weight": 0.35, "common_errors": ["rule_violation", "inconsistency"]}
        }

    async def executeTask(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute QA Manager perspective analysis on guidelines"""

        # Input validation
        if not input_data or "guideline_text" not in input_data:
            return {
                "success": False,
                "error": "Missing guideline_text in input_data",
                "requirements": [],
                "confidence": 0.0
            }

        guideline_text = input_data["guideline_text"]
        domain = input_data.get("domain", "general")

        # Start reasoning tracking
        reasoning_steps = []

        try:
            # Step 1: Extract quality requirements using QA patterns
            reasoning_steps.append("Analyzing guideline text for quality requirements...")
            quality_requirements = await self._extractQualityRequirementsFromGuideline(
                guideline_text, domain
            )

            # Step 2: Identify validation criteria
            reasoning_steps.append("Identifying validation criteria and checkpoints...")
            validation_criteria = await self._identifyValidationCriteriaFromText(guideline_text)

            # Step 3: Extract review processes
            reasoning_steps.append("Extracting review processes and quality gates...")
            review_processes = await self._extractReviewProcessesFromGuideline(guideline_text)

            # Step 4: Calculate confidence based on pattern matches
            reasoning_steps.append("Calculating confidence based on pattern recognition...")
            confidence = self._calculateExtractionConfidence(
                quality_requirements, validation_criteria, review_processes
            )

            # Step 5: Store learnings in memory
            reasoning_steps.append("Storing extraction patterns in memory...")
            await self._storeQALearningsInMemory(
                domain, quality_requirements, confidence
            )

            result = {
                "success": True,
                "quality_requirements": [req.__dict__ for req in quality_requirements],
                "validation_criteria": validation_criteria,
                "review_processes": review_processes,
                "confidence": confidence,
                "domain": domain,
                "extraction_timestamp": datetime.now().isoformat(),
                "reasoning_steps": reasoning_steps
            }

            # Meta-reasoning: Evaluate our own performance
            if hasattr(self, '_meta_reasoning_engine') and self._meta_reasoning_engine:
                meta_result = await self._meta_reasoning_engine.evaluate_decision(
                    decision_context="qa_requirements_extraction",
                    input_data=input_data,
                    output_data=result,
                    confidence=confidence
                )
                result["meta_reasoning"] = meta_result

            return result

        except Exception as e:
            return {
                "success": False,
                "error": f"QA Manager extraction failed: {str(e)}",
                "requirements": [],
                "confidence": 0.0,
                "reasoning_steps": reasoning_steps
            }

    async def _extractQualityRequirementsFromGuideline(
        self,
        guideline_text: str,
        domain: str
    ) -> List[QualityRequirement]:
        """Extract quality requirements using QA Manager patterns"""

        requirements = []
        req_counter = 1

        # Extract accuracy requirements
        for pattern in self.qa_patterns["accuracy_patterns"]:
            matches = re.finditer(pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                req = QualityRequirement(
                    requirement_id=f"ACC_{req_counter:03d}",
                    category="accuracy",
                    description=f"Maintain accuracy threshold: {match.group(1)}",
                    threshold=float(match.group(1).replace('%', '')) if '%' in match.group(1) else float(match.group(1)),
                    validation_method="automated_accuracy_check",
                    criticality="high",
                    source_text=match.group(0),
                    confidence=0.85
                )
                requirements.append(req)
                req_counter += 1

        # Extract review requirements
        for pattern in self.qa_patterns["review_patterns"]:
            matches = re.finditer(pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                req = QualityRequirement(
                    requirement_id=f"REV_{req_counter:03d}",
                    category="review_process",
                    description=f"Review requirement: {match.group(0)}",
                    threshold=None,
                    validation_method="human_review",
                    criticality="medium",
                    source_text=match.group(0),
                    confidence=0.75
                )
                requirements.append(req)
                req_counter += 1

        # Add domain-specific quality requirements
        if domain in ["medical", "legal", "financial"]:
            req = QualityRequirement(
                requirement_id=f"DOM_{req_counter:03d}",
                category="domain_compliance",
                description=f"Maintain {domain} domain compliance standards",
                threshold=95.0,
                validation_method="domain_expert_review",
                criticality="high",
                source_text="Domain-specific requirement",
                confidence=0.90
            )
            requirements.append(req)

        return requirements

    async def _identifyValidationCriteriaFromText(self, guideline_text: str) -> List[Dict[str, Any]]:
        """Identify validation criteria from guideline text"""

        validation_criteria = []

        # Find validation patterns
        for pattern in self.qa_patterns["validation_patterns"]:
            matches = re.finditer(pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                # Extract surrounding context (50 chars before and after)
                start = max(0, match.start() - 50)
                end = min(len(guideline_text), match.end() + 50)
                context = guideline_text[start:end]

                criteria = {
                    "validation_type": "manual_verification",
                    "description": match.group(0),
                    "context": context,
                    "automation_potential": "medium",
                    "confidence": 0.70
                }
                validation_criteria.append(criteria)

        return validation_criteria

    async def _extractReviewProcessesFromGuideline(self, guideline_text: str) -> List[Dict[str, Any]]:
        """Extract review processes and quality gates"""

        review_processes = []

        # Pattern for review processes
        review_keywords = [
            "supervisor review", "quality check", "peer review",
            "expert validation", "final review", "quality gate"
        ]

        for keyword in review_keywords:
            if keyword.lower() in guideline_text.lower():
                process = {
                    "process_type": keyword.replace(" ", "_"),
                    "trigger": "completion_of_annotation",
                    "reviewer_type": "human_expert",
                    "automation_level": "manual",
                    "confidence": 0.80
                }
                review_processes.append(process)

        return review_processes

    def _calculateExtractionConfidence(
        self,
        requirements: List[QualityRequirement],
        validation_criteria: List[Dict[str, Any]],
        review_processes: List[Dict[str, Any]]
    ) -> float:
        """Calculate confidence in extraction based on pattern matches"""

        # Base confidence from number of requirements found
        req_confidence = min(len(requirements) * 0.15, 0.6)

        # Boost from validation criteria
        val_confidence = min(len(validation_criteria) * 0.1, 0.2)

        # Boost from review processes
        rev_confidence = min(len(review_processes) * 0.05, 0.15)

        # Domain boost (some guidelines are more explicit)
        domain_boost = 0.05

        total_confidence = req_confidence + val_confidence + rev_confidence + domain_boost

        return min(total_confidence, 1.0)

    async def _storeQALearningsInMemory(
        self,
        domain: str,
        requirements: List[QualityRequirement],
        confidence: float
    ):
        """Store QA extraction learnings in memory for future improvement"""

        if not self._memory_manager:
            return

        # Store domain-specific patterns
        learning_data = {
            "agent_type": "qa_manager_persona",
            "domain": domain,
            "requirements_count": len(requirements),
            "confidence": confidence,
            "timestamp": datetime.now().isoformat(),
            "quality_categories": [req.category for req in requirements],
            "success_patterns": [req.source_text for req in requirements if req.confidence > 0.8]
        }

        await self._memory_manager.store(
            key=f"qa_extraction_{domain}_{datetime.now().strftime('%Y%m%d')}",
            value=learning_data
        )

    async def explainReasoning(self) -> Dict[str, Any]:
        """Explain the QA Manager's reasoning process"""

        return {
            "agent_perspective": "QA Manager Persona",
            "focus_areas": [
                "Quality thresholds and metrics",
                "Validation criteria identification",
                "Review process mapping",
                "Error prevention strategies"
            ],
            "pattern_categories": list(self.qa_patterns.keys()),
            "quality_categories": list(self.quality_categories.keys()),
            "confidence_factors": [
                "Number of quality requirements found",
                "Clarity of validation criteria",
                "Presence of review processes",
                "Domain-specific requirements"
            ],
            "improvement_methods": [
                "Pattern learning from failed extractions",
                "Domain-specific template building",
                "Cross-project quality pattern sharing"
            ]
        }

    def getCapabilities(self) -> List[str]:
        """Return QA Manager capabilities"""
        return self.capabilities

    def getInputTypes(self) -> List[str]:
        """Return supported input types"""
        return self.input_types

    def getOutputTypes(self) -> List[str]:
        """Return generated output types"""
        return self.output_types
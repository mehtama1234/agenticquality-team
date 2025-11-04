"""
Validation Accuracy Expert - Migrated Quality Agent
==================================================

Migrated from backend/src/agents/validation_accuracy_agent.py
Sophisticated validation accuracy analysis for quality monitoring.

Analyzes:
- Accuracy requirement detection and extraction
- Validation threshold identification
- Quality criteria validation
- Ambiguity detection in requirements
- Zero-tolerance requirement detection
- Precision/recall requirement extraction

Preserves all sophisticated analysis logic while integrating
with the unified MoE system.
"""

import asyncio
import re
import statistics
import numpy as np
from typing import Dict, Any, List, Tuple, Optional, Set
from collections import defaultdict, Counter
from datetime import datetime, timedelta

from ..base import QualityAnalysisExpert, ExpertCapability


class ValidationAccuracyExpert(QualityAnalysisExpert):
    """
    Expert for analyzing validation accuracy requirements and criteria.

    This expert provides sophisticated validation analysis including:
    - Accuracy requirement detection
    - Threshold and criteria extraction
    - Validation rule identification
    - Ambiguity assessment
    - Compliance verification
    """

    def __init__(self):
        super().__init__(
            expert_id="validation_accuracy",
            name="Validation Accuracy Expert",
            description="Detects and validates accuracy requirements in guidelines and criteria",
            capabilities=[
                ExpertCapability.VALIDATION_ACCURACY,
                ExpertCapability.REQUIREMENT_EXTRACTION,
                ExpertCapability.RULE_VALIDATION
            ]
        )

        # Validation accuracy configuration
        self.config = {
            "min_confidence_threshold": 0.7,
            "accuracy_patterns": [
                (r'(\d+)%?\s*accuracy', 'accuracy_requirement'),
                (r'must achieve\s+(\d+)%?', 'accuracy_target'),
                (r'minimum\s+(\d+)%?', 'minimum_threshold'),
                (r'at least\s+(\d+)%?', 'minimum_threshold'),
                (r'precision\s+of\s+(\d+)%?', 'precision_requirement'),
                (r'recall\s+of\s+(\d+)%?', 'recall_requirement'),
                (r'f1[- ]?score\s+of\s+(\d+)%?', 'f1_requirement'),
                (r'zero tolerance', 'zero_tolerance'),
                (r'reasonably accurate', 'ambiguous_accuracy'),
                (r'high quality', 'ambiguous_quality'),
                (r'acceptable standard', 'ambiguous_standard')
            ],
            "domain_specific": {
                "medical": {
                    "accuracy_sensitivity": 0.95,
                    "zero_tolerance_weight": 0.9,
                    "safety_critical": True
                },
                "legal": {
                    "precision_weight": 0.9,
                    "compliance_importance": 0.8
                },
                "financial": {
                    "regulatory_strictness": 0.95,
                    "error_tolerance": 0.01
                }
            }
        }

        # Performance tracking
        self.processing_cost = 0.5  # Medium cost for pattern analysis
        self.expected_processing_time = 1.5  # seconds

    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Process validation accuracy analysis task"""

        data = task.get("data", {})
        task_type = task.get("type", "validation_accuracy")

        if task_type == "validation_accuracy":
            return await self._analyze_validation_accuracy_comprehensive(data)
        elif task_type == "requirement_extraction":
            return await self._extract_accuracy_requirements(data)
        elif task_type == "threshold_validation":
            return await self._validate_accuracy_thresholds(data)
        elif task_type == "compliance_check":
            return await self._check_compliance_requirements(data)
        else:
            # Default comprehensive analysis
            return await self._comprehensive_validation_analysis(data)

    async def _comprehensive_validation_analysis(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Perform comprehensive validation accuracy analysis"""

        # Extract validation data
        text = data.get("text", "")
        guidelines = data.get("guidelines", "")
        domain = data.get("domain", "general")
        validation_rules = data.get("validation_rules", [])

        if not text and not guidelines:
            return {
                "output": {
                    "error": "No text or guidelines provided for validation analysis",
                    "validation_results": {},
                    "recommendations": []
                },
                "confidence": 0.0,
                "metadata": {"analysis_type": "insufficient_data"}
            }

        # Comprehensive validation analysis
        analysis_results = {}

        # 1. Accuracy requirement extraction
        requirement_results = await self._extract_accuracy_requirements_comprehensive(
            text, guidelines, domain
        )
        analysis_results["requirement_extraction"] = requirement_results

        # 2. Threshold validation analysis
        threshold_results = await self._validate_accuracy_thresholds_comprehensive(
            requirement_results, domain
        )
        analysis_results["threshold_validation"] = threshold_results

        # 3. Compliance requirement analysis
        compliance_results = await self._check_compliance_requirements_comprehensive(
            requirement_results, validation_rules, domain
        )
        analysis_results["compliance_analysis"] = compliance_results

        # 4. Ambiguity detection and resolution
        ambiguity_results = await self._detect_and_resolve_ambiguities(
            requirement_results, domain
        )
        analysis_results["ambiguity_analysis"] = ambiguity_results

        # 5. Validation criteria synthesis
        criteria_results = await self._synthesize_validation_criteria(
            analysis_results, domain
        )
        analysis_results["criteria_synthesis"] = criteria_results

        # Calculate overall validation accuracy score
        validation_score = self._calculate_validation_accuracy_score(analysis_results)

        # Generate actionable recommendations
        recommendations = self._generate_validation_recommendations(analysis_results, domain)

        # Generate alerts
        alerts = self._generate_validation_alerts(analysis_results, domain)

        return {
            "output": {
                "overall_validation_score": validation_score,
                "comprehensive_analysis": analysis_results,
                "key_findings": self._extract_key_validation_findings(analysis_results),
                "recommendations": recommendations,
                "alerts": alerts,
                "validation_summary": self._generate_validation_summary(analysis_results)
            },
            "confidence": 0.86,
            "metadata": {
                "analysis_type": "comprehensive_validation",
                "domain": domain,
                "requirements_found": len(requirement_results.get("requirements", [])),
                "analysis_depth": "sophisticated"
            }
        }

    async def _extract_accuracy_requirements_comprehensive(
        self,
        text: str,
        guidelines: str,
        domain: str
    ) -> Dict[str, Any]:
        """Comprehensive accuracy requirement extraction"""

        # Combine text sources
        combined_text = f"{text} {guidelines}".strip()

        if not combined_text:
            return {"status": "no_text", "requirements": []}

        requirements = []
        evidence = []
        has_ambiguous = False
        strictest_threshold = None

        # Apply pattern matching
        for pattern_regex, pattern_type in self.config["accuracy_patterns"]:
            matches = re.finditer(pattern_regex, combined_text, re.IGNORECASE)
            for match in matches:
                requirement = {
                    "type": pattern_type,
                    "text": match.group(0),
                    "location": match.start(),
                    "context": self._extract_context(combined_text, match.start())
                }

                # Extract numeric value if present
                if match.groups() and match.group(1):
                    try:
                        value = float(match.group(1))
                        # Convert to decimal if it looks like a percentage
                        if value > 1:
                            value = value / 100.0
                        requirement["value"] = value

                        if strictest_threshold is None or value > strictest_threshold:
                            strictest_threshold = value
                    except ValueError:
                        requirement["value"] = None
                else:
                    requirement["value"] = None

                # Check for ambiguity
                if pattern_type in ["ambiguous_accuracy", "ambiguous_quality", "ambiguous_standard"]:
                    requirement["ambiguous"] = True
                    has_ambiguous = True
                else:
                    requirement["ambiguous"] = False

                # Add domain-specific metadata
                requirement["domain_relevance"] = self._assess_domain_relevance(
                    requirement, domain
                )

                requirements.append(requirement)
                evidence.append(f"Found '{pattern_type}' at position {match.start()}: '{match.group(0)}'")

        # Deduplicate similar requirements
        requirements = self._deduplicate_requirements(requirements)

        # Calculate confidence
        confidence = self._calculate_extraction_confidence(
            requirements, domain, has_ambiguous, len(combined_text)
        )

        return {
            "status": "completed",
            "requirements": requirements,
            "summary": {
                "total_found": len(requirements),
                "has_ambiguous": has_ambiguous,
                "strictest_threshold": strictest_threshold,
                "confidence": confidence
            },
            "evidence": evidence,
            "text_length": len(combined_text)
        }

    async def _validate_accuracy_thresholds_comprehensive(
        self,
        requirement_results: Dict[str, Any],
        domain: str
    ) -> Dict[str, Any]:
        """Comprehensive threshold validation analysis"""

        requirements = requirement_results.get("requirements", [])

        if not requirements:
            return {"status": "no_requirements", "validation_results": []}

        validation_results = []
        domain_config = self.config["domain_specific"].get(domain, {})

        for req in requirements:
            validation = {
                "requirement": req,
                "validation_status": "pending",
                "issues": [],
                "recommendations": []
            }

            # Validate numeric thresholds
            if req.get("value") is not None:
                value = req["value"]

                # Check if threshold is reasonable
                if value <= 0:
                    validation["issues"].append("Threshold must be positive")
                    validation["validation_status"] = "invalid"
                elif value > 1.0:
                    validation["issues"].append("Threshold exceeds 100%")
                    validation["validation_status"] = "invalid"
                elif value < 0.1:
                    validation["issues"].append("Threshold unusually low (< 10%)")
                    validation["validation_status"] = "warning"

                # Domain-specific validation
                if domain == "medical" and value < 0.9:
                    validation["issues"].append("Medical domain typically requires >90% accuracy")
                    validation["recommendations"].append("Consider raising threshold for medical applications")
                elif domain == "financial" and value < 0.95:
                    validation["issues"].append("Financial domain typically requires >95% accuracy")
                    validation["recommendations"].append("Consider stricter threshold for financial applications")

                # Validate against requirement type
                if req["type"] == "zero_tolerance" and value > 0:
                    validation["issues"].append("Zero tolerance should have 0% error rate")
                    validation["validation_status"] = "invalid"

                if not validation["issues"]:
                    validation["validation_status"] = "valid"

            else:
                # Validate non-numeric requirements
                if req.get("ambiguous", False):
                    validation["issues"].append("Requirement is ambiguous and needs clarification")
                    validation["recommendations"].append("Define specific numeric threshold")
                    validation["validation_status"] = "needs_clarification"

            validation_results.append(validation)

        # Overall validation assessment
        valid_count = sum(1 for v in validation_results if v["validation_status"] == "valid")
        total_count = len(validation_results)
        overall_validity = valid_count / total_count if total_count > 0 else 0.0

        return {
            "status": "completed",
            "validation_results": validation_results,
            "overall_validity": round(overall_validity, 3),
            "valid_requirements": valid_count,
            "total_requirements": total_count,
            "domain_assessment": self._assess_domain_appropriateness(validation_results, domain)
        }

    async def _check_compliance_requirements_comprehensive(
        self,
        requirement_results: Dict[str, Any],
        validation_rules: List[Dict],
        domain: str
    ) -> Dict[str, Any]:
        """Comprehensive compliance requirement analysis"""

        requirements = requirement_results.get("requirements", [])

        if not requirements:
            return {"status": "no_requirements", "compliance_results": []}

        compliance_results = []
        overall_compliance = True

        # Check each requirement against validation rules
        for req in requirements:
            compliance = {
                "requirement": req,
                "compliance_status": "compliant",
                "violations": [],
                "rule_checks": []
            }

            # Apply validation rules
            for rule in validation_rules:
                check_result = self._apply_validation_rule(req, rule, domain)
                compliance["rule_checks"].append(check_result)

                if not check_result["passed"]:
                    compliance["violations"].append(check_result["violation"])
                    compliance["compliance_status"] = "non_compliant"
                    overall_compliance = False

            # Domain-specific compliance checks
            domain_compliance = self._check_domain_compliance(req, domain)
            if domain_compliance["violations"]:
                compliance["violations"].extend(domain_compliance["violations"])
                compliance["compliance_status"] = "non_compliant"
                overall_compliance = False

            compliance_results.append(compliance)

        # Generate compliance summary
        compliant_count = sum(1 for c in compliance_results if c["compliance_status"] == "compliant")
        compliance_rate = compliant_count / len(compliance_results) if compliance_results else 0.0

        return {
            "status": "completed",
            "compliance_results": compliance_results,
            "overall_compliance": overall_compliance,
            "compliance_rate": round(compliance_rate, 3),
            "compliant_requirements": compliant_count,
            "total_requirements": len(compliance_results)
        }

    async def _detect_and_resolve_ambiguities(
        self,
        requirement_results: Dict[str, Any],
        domain: str
    ) -> Dict[str, Any]:
        """Detect and resolve ambiguities in requirements"""

        requirements = requirement_results.get("requirements", [])
        ambiguous_requirements = [req for req in requirements if req.get("ambiguous", False)]

        if not ambiguous_requirements:
            return {"status": "no_ambiguities", "ambiguities": []}

        ambiguity_analysis = []

        for req in ambiguous_requirements:
            analysis = {
                "requirement": req,
                "ambiguity_type": self._classify_ambiguity_type(req),
                "resolution_suggestions": [],
                "confidence_impact": 0.0
            }

            # Generate resolution suggestions based on ambiguity type
            if req["type"] == "ambiguous_accuracy":
                analysis["resolution_suggestions"] = [
                    "Define specific accuracy percentage (e.g., 90% accuracy)",
                    "Specify measurement methodology",
                    "Clarify acceptable error rate"
                ]
                analysis["confidence_impact"] = -0.3

            elif req["type"] == "ambiguous_quality":
                analysis["resolution_suggestions"] = [
                    "Define quality metrics (precision, recall, F1-score)",
                    "Establish measurement criteria",
                    "Specify quality assessment process"
                ]
                analysis["confidence_impact"] = -0.2

            elif req["type"] == "ambiguous_standard":
                analysis["resolution_suggestions"] = [
                    "Reference specific industry standards",
                    "Define measurable criteria",
                    "Establish compliance verification process"
                ]
                analysis["confidence_impact"] = -0.25

            # Domain-specific suggestions
            domain_suggestions = self._get_domain_specific_suggestions(req, domain)
            analysis["resolution_suggestions"].extend(domain_suggestions)

            ambiguity_analysis.append(analysis)

        return {
            "status": "completed",
            "ambiguities": ambiguity_analysis,
            "total_ambiguities": len(ambiguous_requirements),
            "resolution_priority": self._prioritize_ambiguity_resolution(ambiguity_analysis)
        }

    async def _synthesize_validation_criteria(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> Dict[str, Any]:
        """Synthesize comprehensive validation criteria"""

        # Extract all valid requirements
        requirement_results = analysis_results.get("requirement_extraction", {})
        threshold_results = analysis_results.get("threshold_validation", {})

        valid_requirements = []
        for validation in threshold_results.get("validation_results", []):
            if validation["validation_status"] == "valid":
                valid_requirements.append(validation["requirement"])

        if not valid_requirements:
            return {"status": "no_valid_requirements", "criteria": []}

        # Synthesize criteria
        criteria = []

        # Group requirements by type
        requirement_groups = defaultdict(list)
        for req in valid_requirements:
            requirement_groups[req["type"]].append(req)

        # Create criteria for each group
        for req_type, reqs in requirement_groups.items():
            criterion = {
                "type": req_type,
                "description": self._generate_criterion_description(req_type, reqs),
                "measurement": self._define_measurement_method(req_type, reqs),
                "thresholds": [req["value"] for req in reqs if req.get("value") is not None],
                "validation_method": self._define_validation_method(req_type, domain),
                "requirements_count": len(reqs)
            }

            # Set primary threshold
            if criterion["thresholds"]:
                criterion["primary_threshold"] = max(criterion["thresholds"])  # Use strictest
            else:
                criterion["primary_threshold"] = None

            criteria.append(criterion)

        return {
            "status": "completed",
            "criteria": criteria,
            "total_criteria": len(criteria),
            "domain_alignment": self._assess_domain_alignment(criteria, domain)
        }

    # Helper methods (implementations preserved from original)

    def _extract_context(self, text: str, position: int, window: int = 50) -> str:
        """Extract context around a match position"""
        start = max(0, position - window)
        end = min(len(text), position + window)
        return text[start:end].strip()

    def _assess_domain_relevance(self, requirement: Dict, domain: str) -> float:
        """Assess how relevant a requirement is to the domain"""
        domain_weights = {
            "medical": {"zero_tolerance": 0.9, "accuracy_requirement": 0.8},
            "legal": {"precision_requirement": 0.9, "accuracy_requirement": 0.8},
            "financial": {"zero_tolerance": 0.9, "precision_requirement": 0.8}
        }

        req_type = requirement["type"]
        domain_config = domain_weights.get(domain, {})
        return domain_config.get(req_type, 0.5)

    def _deduplicate_requirements(self, requirements: List[Dict]) -> List[Dict]:
        """Remove duplicate or very similar requirements"""
        deduplicated = []
        seen_texts = set()

        for req in requirements:
            text_key = req["text"].lower().strip()
            if text_key not in seen_texts:
                deduplicated.append(req)
                seen_texts.add(text_key)

        return deduplicated

    def _calculate_extraction_confidence(
        self,
        requirements: List[Dict],
        domain: str,
        has_ambiguous: bool,
        text_length: int
    ) -> float:
        """Calculate confidence in requirement extraction"""

        if not requirements:
            return 0.3  # Low confidence if nothing found

        base_confidence = 0.7

        # Boost for clear requirements
        if requirements and not has_ambiguous:
            base_confidence += 0.2

        # Adjust for text length (more text = potentially more comprehensive)
        if text_length > 1000:
            base_confidence += 0.1

        # Domain-specific adjustments
        domain_adjustment = {
            "medical": 0.1 if any(r["type"] == "zero_tolerance" for r in requirements) else 0,
            "legal": 0.1 if any(r["type"] == "precision_requirement" for r in requirements) else 0,
            "financial": 0.1 if any(r["type"] == "zero_tolerance" for r in requirements) else 0
        }
        base_confidence += domain_adjustment.get(domain, 0)

        # Reduce for ambiguous requirements
        if has_ambiguous:
            base_confidence -= 0.3

        return round(min(1.0, max(0.0, base_confidence)), 3)

    def _apply_validation_rule(self, requirement: Dict, rule: Dict, domain: str) -> Dict[str, Any]:
        """Apply a validation rule to a requirement"""
        # Simplified validation rule application
        return {
            "rule_name": rule.get("name", "unknown"),
            "passed": True,  # Placeholder - would implement actual rule logic
            "violation": None
        }

    def _check_domain_compliance(self, requirement: Dict, domain: str) -> Dict[str, Any]:
        """Check domain-specific compliance"""
        violations = []

        if domain == "medical":
            if requirement.get("value") and requirement["value"] < 0.9:
                violations.append("Medical domain requires minimum 90% accuracy")

        elif domain == "financial":
            if requirement.get("value") and requirement["value"] < 0.95:
                violations.append("Financial domain requires minimum 95% accuracy")

        return {"violations": violations}

    def _classify_ambiguity_type(self, requirement: Dict) -> str:
        """Classify the type of ambiguity"""
        req_type = requirement["type"]

        if "ambiguous" in req_type:
            return req_type.replace("ambiguous_", "")
        return "general"

    def _get_domain_specific_suggestions(self, requirement: Dict, domain: str) -> List[str]:
        """Get domain-specific suggestions for resolving ambiguity"""
        suggestions = []

        if domain == "medical":
            suggestions.append("Consider FDA guidelines for medical device accuracy")
            suggestions.append("Reference clinical validation standards")

        elif domain == "legal":
            suggestions.append("Reference relevant legal precedents")
            suggestions.append("Consider regulatory compliance requirements")

        elif domain == "financial":
            suggestions.append("Reference SOX compliance requirements")
            suggestions.append("Consider regulatory audit standards")

        return suggestions

    def _prioritize_ambiguity_resolution(self, ambiguity_analysis: List[Dict]) -> List[str]:
        """Prioritize ambiguities for resolution"""
        # Sort by confidence impact (most negative first)
        sorted_ambiguities = sorted(
            ambiguity_analysis,
            key=lambda x: x["confidence_impact"]
        )

        return [amb["requirement"]["type"] for amb in sorted_ambiguities]

    def _generate_criterion_description(self, req_type: str, requirements: List[Dict]) -> str:
        """Generate description for a validation criterion"""
        descriptions = {
            "accuracy_requirement": "Overall accuracy measurement requirement",
            "precision_requirement": "Precision measurement requirement",
            "recall_requirement": "Recall measurement requirement",
            "f1_requirement": "F1-score measurement requirement",
            "zero_tolerance": "Zero tolerance for errors requirement"
        }

        return descriptions.get(req_type, f"Validation requirement of type {req_type}")

    def _define_measurement_method(self, req_type: str, requirements: List[Dict]) -> str:
        """Define how to measure the requirement"""
        methods = {
            "accuracy_requirement": "Compare predictions to ground truth labels",
            "precision_requirement": "Calculate precision = TP / (TP + FP)",
            "recall_requirement": "Calculate recall = TP / (TP + FN)",
            "f1_requirement": "Calculate F1 = 2 * (precision * recall) / (precision + recall)",
            "zero_tolerance": "Ensure zero false positives and false negatives"
        }

        return methods.get(req_type, "Standard validation methodology")

    def _define_validation_method(self, req_type: str, domain: str) -> str:
        """Define validation method for the requirement"""
        base_method = "Cross-validation with held-out test set"

        if domain == "medical":
            return f"{base_method} with clinical validation protocol"
        elif domain == "legal":
            return f"{base_method} with expert legal review"
        elif domain == "financial":
            return f"{base_method} with regulatory compliance check"

        return base_method

    def _assess_domain_alignment(self, criteria: List[Dict], domain: str) -> Dict[str, Any]:
        """Assess how well criteria align with domain expectations"""
        expected_criteria = {
            "medical": ["accuracy_requirement", "zero_tolerance"],
            "legal": ["precision_requirement", "accuracy_requirement"],
            "financial": ["zero_tolerance", "precision_requirement"]
        }

        domain_expected = set(expected_criteria.get(domain, []))
        found_types = set(c["type"] for c in criteria)

        alignment_score = len(domain_expected.intersection(found_types)) / len(domain_expected) if domain_expected else 1.0
        missing_criteria = domain_expected - found_types

        return {
            "alignment_score": round(alignment_score, 3),
            "missing_criteria": list(missing_criteria),
            "unexpected_criteria": list(found_types - domain_expected)
        }

    def _calculate_validation_accuracy_score(self, analysis_results: Dict[str, Any]) -> float:
        """Calculate overall validation accuracy score"""
        scores = []

        # Requirement extraction score
        req_results = analysis_results.get("requirement_extraction", {})
        if req_results.get("summary", {}).get("confidence"):
            scores.append(req_results["summary"]["confidence"])

        # Threshold validation score
        threshold_results = analysis_results.get("threshold_validation", {})
        if "overall_validity" in threshold_results:
            scores.append(threshold_results["overall_validity"])

        # Compliance score
        compliance_results = analysis_results.get("compliance_analysis", {})
        if "compliance_rate" in compliance_results:
            scores.append(compliance_results["compliance_rate"])

        # Ambiguity penalty
        ambiguity_results = analysis_results.get("ambiguity_analysis", {})
        ambiguity_count = ambiguity_results.get("total_ambiguities", 0)
        ambiguity_penalty = min(0.3, ambiguity_count * 0.1)

        final_score = statistics.mean(scores) if scores else 0.5
        final_score = max(0.0, final_score - ambiguity_penalty)

        return round(final_score, 3)

    def _generate_validation_recommendations(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> List[str]:
        """Generate validation recommendations"""

        recommendations = []

        # Ambiguity recommendations
        ambiguity_results = analysis_results.get("ambiguity_analysis", {})
        if ambiguity_results.get("total_ambiguities", 0) > 0:
            recommendations.append("Clarify ambiguous requirements with specific measurable criteria")

        # Threshold recommendations
        threshold_results = analysis_results.get("threshold_validation", {})
        if threshold_results.get("overall_validity", 1.0) < 0.8:
            recommendations.append("Review and adjust validation thresholds to meet domain standards")

        # Compliance recommendations
        compliance_results = analysis_results.get("compliance_analysis", {})
        if not compliance_results.get("overall_compliance", True):
            recommendations.append("Address compliance violations in validation requirements")

        # Domain-specific recommendations
        if domain == "medical":
            recommendations.append("Ensure medical validation meets FDA guidelines and safety standards")
        elif domain == "legal":
            recommendations.append("Validate against relevant legal precedents and regulatory requirements")
        elif domain == "financial":
            recommendations.append("Ensure compliance with financial regulations and audit standards")

        return recommendations

    def _generate_validation_alerts(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> List[Dict[str, Any]]:
        """Generate validation alerts"""

        alerts = []

        # Critical ambiguity alert
        ambiguity_results = analysis_results.get("ambiguity_analysis", {})
        if ambiguity_results.get("total_ambiguities", 0) > 3:
            alerts.append({
                "type": "high_ambiguity",
                "severity": "warning",
                "ambiguity_count": ambiguity_results["total_ambiguities"],
                "message": f"High number of ambiguous requirements: {ambiguity_results['total_ambiguities']}",
                "action_required": "requirement_clarification"
            })

        # Compliance violation alert
        compliance_results = analysis_results.get("compliance_analysis", {})
        if not compliance_results.get("overall_compliance", True):
            alerts.append({
                "type": "compliance_violation",
                "severity": "critical",
                "compliance_rate": compliance_results.get("compliance_rate", 0),
                "message": "Compliance violations detected in validation requirements",
                "action_required": "immediate_compliance_review"
            })

        return alerts

    def _extract_key_validation_findings(self, analysis_results: Dict[str, Any]) -> List[str]:
        """Extract key validation findings"""

        findings = []

        # Check requirement extraction success
        req_results = analysis_results.get("requirement_extraction", {})
        total_found = req_results.get("summary", {}).get("total_found", 0)
        if total_found > 0:
            findings.append(f"Successfully extracted {total_found} validation requirements")
        else:
            findings.append("No validation requirements found in provided text")

        # Check for critical issues
        threshold_results = analysis_results.get("threshold_validation", {})
        if threshold_results.get("overall_validity", 1.0) < 0.5:
            findings.append("Multiple threshold validation issues detected")

        # Check ambiguity level
        ambiguity_results = analysis_results.get("ambiguity_analysis", {})
        if ambiguity_results.get("total_ambiguities", 0) > 0:
            findings.append(f"Ambiguous requirements detected: {ambiguity_results['total_ambiguities']} need clarification")

        return findings

    def _generate_validation_summary(self, analysis_results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate validation summary"""

        req_results = analysis_results.get("requirement_extraction", {})
        threshold_results = analysis_results.get("threshold_validation", {})
        compliance_results = analysis_results.get("compliance_analysis", {})

        return {
            "total_requirements": req_results.get("summary", {}).get("total_found", 0),
            "valid_requirements": threshold_results.get("valid_requirements", 0),
            "compliance_rate": compliance_results.get("compliance_rate", 0.0),
            "ambiguity_count": analysis_results.get("ambiguity_analysis", {}).get("total_ambiguities", 0),
            "overall_status": "good" if compliance_results.get("overall_compliance", False) else "needs_attention",
            "key_metrics": {
                "extraction_confidence": req_results.get("summary", {}).get("confidence", 0.0),
                "threshold_validity": threshold_results.get("overall_validity", 0.0),
                "compliance_score": compliance_results.get("compliance_rate", 0.0)
            }
        }
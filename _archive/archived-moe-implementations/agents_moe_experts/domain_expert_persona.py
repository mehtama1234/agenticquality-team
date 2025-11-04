"""
Domain Expert Persona - MOE Component
====================================

Domain Expert that understands technical requirements and domain-specific patterns.
Extracts technical constraints, terminology, and domain-specific rules from guidelines.

Based on backend-main pipeline: 01_extraction/domain_expert_persona.py
Enhanced with real project learnings for entertainment vs medical vs legal domains.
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
class DomainRequirement:
    """Represents a domain-specific requirement extracted by Domain Expert"""
    requirement_id: str
    domain: str  # entertainment, medical, legal, financial, etc.
    category: str  # terminology, constraints, rules, standards
    description: str
    technical_details: Optional[str]
    complexity_level: str  # simple, moderate, complex
    source_text: str
    confidence: float
    automation_potential: str  # high, medium, low


class DomainExpertPersonaForTechnicalRequirementsExtraction(AgentContract):
    """
    Domain Expert Persona - Extracts technical and domain-specific requirements

    This expert simulates a domain specialist's perspective when analyzing guidelines,
    focusing on:
    - Domain-specific terminology and concepts
    - Technical constraints and requirements
    - Industry standards and best practices
    - Complex domain rules and logic
    - Platform-specific considerations
    """

    def __init__(self):
        super().__init__()
        self.agent_type = "Domain_Expert_Persona"
        self.capabilities = [
            "domain_terminology_extraction",
            "technical_constraints_identification",
            "industry_standards_detection",
            "complexity_assessment",
            "platform_requirements_analysis"
        ]
        self.input_types = ["pdf_guideline", "text_guideline", "word_document"]
        self.output_types = ["domain_requirements", "technical_constraints", "terminology_map"]

        # Domain-specific patterns from real project analysis
        self.domain_patterns = {
            "entertainment": {
                "entities": [
                    r"character.*?name",
                    r"actor.*?name",
                    r"protagonist",
                    r"antagonist",
                    r"main.*?character",
                    r"supporting.*?character"
                ],
                "platforms": [
                    r"web.*?version",
                    r"app.*?store.*?version",
                    r"mobile.*?platform",
                    r"streaming.*?platform"
                ],
                "common_errors": ["character_actor_confusion", "platform_differences"],
                "complexity_indicators": ["personalization", "multi-platform", "character_mapping"]
            },
            "medical": {
                "entities": [
                    r"patient.*?information",
                    r"medical.*?record",
                    r"diagnosis",
                    r"treatment.*?plan",
                    r"medication",
                    r"symptom"
                ],
                "standards": [
                    r"HIPAA",
                    r"FDA.*?guidelines",
                    r"medical.*?terminology",
                    r"clinical.*?standards"
                ],
                "common_errors": ["terminology_precision", "compliance_violations"],
                "complexity_indicators": ["regulatory_compliance", "safety_critical", "terminology_precision"]
            },
            "legal": {
                "entities": [
                    r"contract.*?clause",
                    r"legal.*?document",
                    r"agreement",
                    r"terms.*?conditions",
                    r"liability",
                    r"jurisdiction"
                ],
                "standards": [
                    r"legal.*?compliance",
                    r"regulatory.*?requirement",
                    r"statutory.*?obligation"
                ],
                "common_errors": ["legal_precision", "jurisdictional_differences"],
                "complexity_indicators": ["legal_precision", "multi_jurisdiction", "compliance_critical"]
            }
        }

        # Technical complexity patterns
        self.technical_patterns = {
            "simple": [
                r"select.*?from.*?list",
                r"check.*?box",
                r"yes.*?no.*?question",
                r"single.*?choice"
            ],
            "moderate": [
                r"multiple.*?selection",
                r"conditional.*?logic",
                r"if.*?then.*?else",
                r"categorize.*?based.*?on"
            ],
            "complex": [
                r"multi.*?step.*?process",
                r"cross.*?reference.*?multiple",
                r"analyze.*?sentiment",
                r"extract.*?entities.*?and.*?relationships"
            ]
        }

    async def executeTask(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute Domain Expert perspective analysis on guidelines"""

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
            # Step 1: Classify domain if not provided
            if domain == "general":
                reasoning_steps.append("Classifying domain from guideline content...")
                domain = await self._classifyDomainFromText(guideline_text)

            # Step 2: Extract domain-specific requirements
            reasoning_steps.append(f"Extracting {domain} domain requirements...")
            domain_requirements = await self._extractDomainRequirementsFromGuideline(
                guideline_text, domain
            )

            # Step 3: Identify technical complexity
            reasoning_steps.append("Analyzing technical complexity indicators...")
            complexity_analysis = await self._analyzeTechnicalComplexity(guideline_text)

            # Step 4: Extract terminology and entities
            reasoning_steps.append("Extracting domain terminology and entity patterns...")
            terminology_map = await self._extractDomainTerminology(guideline_text, domain)

            # Step 5: Identify platform-specific requirements
            reasoning_steps.append("Identifying platform-specific requirements...")
            platform_requirements = await self._extractPlatformRequirements(guideline_text, domain)

            # Step 6: Calculate confidence
            reasoning_steps.append("Calculating domain expertise confidence...")
            confidence = self._calculateDomainConfidence(
                domain_requirements, complexity_analysis, terminology_map
            )

            # Step 7: Store domain learnings
            reasoning_steps.append("Storing domain expertise in memory...")
            await self._storeDomainLearningsInMemory(
                domain, domain_requirements, terminology_map, confidence
            )

            result = {
                "success": True,
                "domain": domain,
                "domain_requirements": [req.__dict__ for req in domain_requirements],
                "complexity_analysis": complexity_analysis,
                "terminology_map": terminology_map,
                "platform_requirements": platform_requirements,
                "confidence": confidence,
                "extraction_timestamp": datetime.now().isoformat(),
                "reasoning_steps": reasoning_steps
            }

            # Meta-reasoning evaluation
            if hasattr(self, '_meta_reasoning_engine') and self._meta_reasoning_engine:
                meta_result = await self._meta_reasoning_engine.evaluate_decision(
                    decision_context="domain_requirements_extraction",
                    input_data=input_data,
                    output_data=result,
                    confidence=confidence
                )
                result["meta_reasoning"] = meta_result

            return result

        except Exception as e:
            return {
                "success": False,
                "error": f"Domain Expert extraction failed: {str(e)}",
                "requirements": [],
                "confidence": 0.0,
                "reasoning_steps": reasoning_steps
            }

    async def _classifyDomainFromText(self, guideline_text: str) -> str:
        """Classify domain based on text content"""

        text_lower = guideline_text.lower()
        domain_scores = {}

        # Score each domain based on keyword presence
        for domain, patterns in self.domain_patterns.items():
            score = 0

            # Check entity patterns
            for entity_pattern in patterns.get("entities", []):
                matches = len(re.findall(entity_pattern, text_lower, re.IGNORECASE))
                score += matches * 2

            # Check standards patterns
            for standard_pattern in patterns.get("standards", []):
                matches = len(re.findall(standard_pattern, text_lower, re.IGNORECASE))
                score += matches * 3  # Standards are strong indicators

            domain_scores[domain] = score

        # Return domain with highest score, or "general" if no clear match
        if max(domain_scores.values()) > 0:
            return max(domain_scores, key=domain_scores.get)
        return "general"

    async def _extractDomainRequirementsFromGuideline(
        self,
        guideline_text: str,
        domain: str
    ) -> List[DomainRequirement]:
        """Extract domain-specific requirements"""

        requirements = []
        req_counter = 1

        # Get domain-specific patterns
        domain_config = self.domain_patterns.get(domain, {})

        # Extract entity requirements
        for entity_pattern in domain_config.get("entities", []):
            matches = re.finditer(entity_pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                req = DomainRequirement(
                    requirement_id=f"DOM_{domain.upper()}_{req_counter:03d}",
                    domain=domain,
                    category="entity_definition",
                    description=f"Handle {match.group(0)} entities",
                    technical_details=f"Pattern: {entity_pattern}",
                    complexity_level="moderate",
                    source_text=match.group(0),
                    confidence=0.80,
                    automation_potential="high"
                )
                requirements.append(req)
                req_counter += 1

        # Extract standards requirements
        for standard_pattern in domain_config.get("standards", []):
            matches = re.finditer(standard_pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                req = DomainRequirement(
                    requirement_id=f"STD_{domain.upper()}_{req_counter:03d}",
                    domain=domain,
                    category="compliance_standard",
                    description=f"Comply with {match.group(0)} standards",
                    technical_details=f"Standard: {standard_pattern}",
                    complexity_level="complex",
                    source_text=match.group(0),
                    confidence=0.90,
                    automation_potential="medium"
                )
                requirements.append(req)
                req_counter += 1

        return requirements

    async def _analyzeTechnicalComplexity(self, guideline_text: str) -> Dict[str, Any]:
        """Analyze technical complexity of the annotation task"""

        complexity_scores = {"simple": 0, "moderate": 0, "complex": 0}

        # Score based on complexity patterns
        for complexity_level, patterns in self.technical_patterns.items():
            for pattern in patterns:
                matches = len(re.findall(pattern, guideline_text, re.IGNORECASE))
                complexity_scores[complexity_level] += matches

        # Determine overall complexity
        max_complexity = max(complexity_scores, key=complexity_scores.get)

        return {
            "overall_complexity": max_complexity,
            "complexity_scores": complexity_scores,
            "indicators": {
                "simple_patterns": complexity_scores["simple"],
                "moderate_patterns": complexity_scores["moderate"],
                "complex_patterns": complexity_scores["complex"]
            },
            "automation_recommendation": self._getAutomationRecommendation(max_complexity)
        }

    async def _extractDomainTerminology(self, guideline_text: str, domain: str) -> Dict[str, Any]:
        """Extract domain-specific terminology"""

        terminology = {
            "key_terms": [],
            "entity_types": [],
            "relationships": [],
            "domain_vocabulary": []
        }

        # Extract domain-specific terms based on patterns
        domain_config = self.domain_patterns.get(domain, {})

        for entity_pattern in domain_config.get("entities", []):
            matches = re.findall(entity_pattern, guideline_text, re.IGNORECASE)
            terminology["entity_types"].extend(matches)

        # Remove duplicates and clean up
        terminology["entity_types"] = list(set(terminology["entity_types"]))

        return terminology

    async def _extractPlatformRequirements(self, guideline_text: str, domain: str) -> List[Dict[str, Any]]:
        """Extract platform-specific requirements"""

        platform_requirements = []

        # Check for platform indicators
        domain_config = self.domain_patterns.get(domain, {})
        platform_patterns = domain_config.get("platforms", [])

        for platform_pattern in platform_patterns:
            matches = re.finditer(platform_pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                req = {
                    "platform_type": match.group(0),
                    "requirement": f"Handle {match.group(0)} specific formatting",
                    "automation_level": "high",
                    "complexity": "moderate"
                }
                platform_requirements.append(req)

        return platform_requirements

    def _calculateDomainConfidence(
        self,
        requirements: List[DomainRequirement],
        complexity_analysis: Dict[str, Any],
        terminology_map: Dict[str, Any]
    ) -> float:
        """Calculate confidence in domain extraction"""

        # Base confidence from requirements found
        req_confidence = min(len(requirements) * 0.1, 0.5)

        # Complexity understanding boost
        complexity_boost = 0.2 if complexity_analysis["overall_complexity"] != "simple" else 0.1

        # Terminology extraction boost
        term_boost = min(len(terminology_map["entity_types"]) * 0.05, 0.2)

        # Domain specificity boost
        domain_boost = 0.1

        total_confidence = req_confidence + complexity_boost + term_boost + domain_boost

        return min(total_confidence, 1.0)

    def _getAutomationRecommendation(self, complexity_level: str) -> Dict[str, Any]:
        """Get automation recommendation based on complexity"""

        recommendations = {
            "simple": {
                "automation_level": "high",
                "suggested_approach": "rule_based_automation",
                "human_oversight": "minimal",
                "confidence": 0.9
            },
            "moderate": {
                "automation_level": "medium",
                "suggested_approach": "hybrid_ai_human",
                "human_oversight": "selective",
                "confidence": 0.7
            },
            "complex": {
                "automation_level": "low",
                "suggested_approach": "ai_assisted_human",
                "human_oversight": "extensive",
                "confidence": 0.5
            }
        }

        return recommendations.get(complexity_level, recommendations["moderate"])

    async def _storeDomainLearningsInMemory(
        self,
        domain: str,
        requirements: List[DomainRequirement],
        terminology_map: Dict[str, Any],
        confidence: float
    ):
        """Store domain extraction learnings in memory"""

        if not self._memory_manager:
            return

        learning_data = {
            "agent_type": "domain_expert_persona",
            "domain": domain,
            "requirements_count": len(requirements),
            "confidence": confidence,
            "timestamp": datetime.now().isoformat(),
            "requirement_categories": [req.category for req in requirements],
            "entity_types": terminology_map.get("entity_types", []),
            "success_patterns": [req.source_text for req in requirements if req.confidence > 0.85]
        }

        await self._memory_manager.store(
            key=f"domain_extraction_{domain}_{datetime.now().strftime('%Y%m%d')}",
            value=learning_data
        )

    async def explainReasoning(self) -> Dict[str, Any]:
        """Explain the Domain Expert's reasoning process"""

        return {
            "agent_perspective": "Domain Expert Persona",
            "focus_areas": [
                "Domain-specific terminology and entities",
                "Technical constraints and requirements",
                "Industry standards and compliance",
                "Platform-specific considerations",
                "Complexity assessment and automation potential"
            ],
            "supported_domains": list(self.domain_patterns.keys()),
            "complexity_levels": list(self.technical_patterns.keys()),
            "confidence_factors": [
                "Domain classification accuracy",
                "Number of domain requirements found",
                "Complexity analysis completeness",
                "Terminology extraction success"
            ],
            "improvement_methods": [
                "Domain-specific pattern library expansion",
                "Cross-project terminology learning",
                "Complexity prediction improvement"
            ]
        }

    def getCapabilities(self) -> List[str]:
        """Return Domain Expert capabilities"""
        return self.capabilities

    def getInputTypes(self) -> List[str]:
        """Return supported input types"""
        return self.input_types

    def getOutputTypes(self) -> List[str]:
        """Return generated output types"""
        return self.output_types
"""
Comprehensive Skillset Taxonomy for Human and AI Agent Matching
==============================================================

Provides a standardized taxonomy for matching guideline requirements
to both human worker skills and AI agent capabilities.
"""

from enum import Enum
from typing import Dict, List, Set, Optional, Union, Any
from dataclasses import dataclass, field
import json


class SkillCategory(Enum):
    """High-level skill categories"""
    ANALYTICAL = "analytical"
    TECHNICAL = "technical"
    DOMAIN_EXPERTISE = "domain_expertise"
    CREATIVE = "creative"
    LINGUISTIC = "linguistic"
    MATHEMATICAL = "mathematical"
    REGULATORY = "regulatory"
    QUALITY_ASSURANCE = "quality_assurance"


class SkillLevel(Enum):
    """Skill proficiency levels"""
    BASIC = "basic"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"
    SPECIALIST = "specialist"


class AgentCompatibility(Enum):
    """Agent type compatibility for skills"""
    AI_ONLY = "ai_only"
    HUMAN_ONLY = "human_only"
    AI_PREFERRED = "ai_preferred"
    HUMAN_PREFERRED = "human_preferred"
    BOTH_CAPABLE = "both_capable"


@dataclass
class SkillDefinition:
    """Comprehensive skill definition"""
    skill_id: str
    name: str
    description: str
    category: SkillCategory

    # Compatibility
    ai_compatibility: AgentCompatibility
    human_compatibility: AgentCompatibility

    # Requirements
    requires_certification: bool = False
    requires_domain_knowledge: bool = False
    requires_creativity: bool = False
    requires_judgment: bool = False

    # Performance characteristics
    typical_ai_accuracy: Optional[float] = None
    typical_human_accuracy: Optional[float] = None
    ai_processing_speed: str = "fast"  # fast, medium, slow
    human_processing_speed: str = "medium"

    # Related skills
    prerequisite_skills: List[str] = field(default_factory=list)
    complementary_skills: List[str] = field(default_factory=list)

    # Examples
    example_tasks: List[str] = field(default_factory=list)
    guideline_keywords: List[str] = field(default_factory=list)


class SkillsetTaxonomy:
    """Central taxonomy for skill definitions and matching"""

    def __init__(self):
        self.skills: Dict[str, SkillDefinition] = {}
        self._category_index: Dict[SkillCategory, Set[str]] = {}
        self._keyword_index: Dict[str, Set[str]] = {}

        # Initialize with comprehensive skill definitions
        self._initialize_skill_definitions()
        self._build_indices()

    def _initialize_skill_definitions(self):
        """Initialize comprehensive skill definitions"""

        # Analytical Skills
        self.skills["data_analysis"] = SkillDefinition(
            skill_id="data_analysis",
            name="Data Analysis",
            description="Analyze datasets to extract insights and patterns",
            category=SkillCategory.ANALYTICAL,
            ai_compatibility=AgentCompatibility.AI_PREFERRED,
            human_compatibility=AgentCompatibility.BOTH_CAPABLE,
            requires_judgment=True,
            typical_ai_accuracy=0.85,
            typical_human_accuracy=0.90,
            ai_processing_speed="fast",
            human_processing_speed="medium",
            prerequisite_skills=["statistics", "pattern_recognition"],
            complementary_skills=["data_visualization", "statistical_modeling"],
            example_tasks=["Analyze annotation accuracy", "Identify data quality issues"],
            guideline_keywords=["analyze", "data", "metrics", "statistics", "patterns"]
        )

        self.skills["accuracy_analysis"] = SkillDefinition(
            skill_id="accuracy_analysis",
            name="Accuracy Analysis",
            description="Evaluate accuracy of annotations against ground truth",
            category=SkillCategory.QUALITY_ASSURANCE,
            ai_compatibility=AgentCompatibility.BOTH_CAPABLE,
            human_compatibility=AgentCompatibility.BOTH_CAPABLE,
            requires_judgment=True,
            typical_ai_accuracy=0.95,
            typical_human_accuracy=0.88,
            ai_processing_speed="fast",
            human_processing_speed="slow",
            prerequisite_skills=["data_analysis", "quality_control"],
            example_tasks=["Calculate precision/recall", "Identify annotation errors"],
            guideline_keywords=["accuracy", "precision", "recall", "validation", "correctness"]
        )

        self.skills["pattern_recognition"] = SkillDefinition(
            skill_id="pattern_recognition",
            name="Pattern Recognition",
            description="Identify patterns and anomalies in data",
            category=SkillCategory.ANALYTICAL,
            ai_compatibility=AgentCompatibility.AI_PREFERRED,
            human_compatibility=AgentCompatibility.HUMAN_PREFERRED,
            requires_creativity=True,
            typical_ai_accuracy=0.90,
            typical_human_accuracy=0.85,
            ai_processing_speed="fast",
            human_processing_speed="medium",
            complementary_skills=["data_analysis", "anomaly_detection"],
            example_tasks=["Detect unusual annotation patterns", "Identify data drift"],
            guideline_keywords=["pattern", "anomaly", "detect", "identify", "unusual"]
        )

        # Technical Skills
        self.skills["json_validation"] = SkillDefinition(
            skill_id="json_validation",
            name="JSON Structure Validation",
            description="Validate JSON structure and schema compliance",
            category=SkillCategory.TECHNICAL,
            ai_compatibility=AgentCompatibility.AI_ONLY,
            human_compatibility=AgentCompatibility.AI_PREFERRED,
            requires_judgment=False,
            typical_ai_accuracy=0.99,
            typical_human_accuracy=0.80,
            ai_processing_speed="fast",
            human_processing_speed="slow",
            example_tasks=["Validate API responses", "Check data format"],
            guideline_keywords=["json", "format", "structure", "schema", "validation"]
        )

        self.skills["api_integration"] = SkillDefinition(
            skill_id="api_integration",
            name="API Integration",
            description="Integrate with external APIs and services",
            category=SkillCategory.TECHNICAL,
            ai_compatibility=AgentCompatibility.AI_PREFERRED,
            human_compatibility=AgentCompatibility.BOTH_CAPABLE,
            requires_domain_knowledge=True,
            typical_ai_accuracy=0.95,
            typical_human_accuracy=0.92,
            ai_processing_speed="fast",
            human_processing_speed="medium",
            prerequisite_skills=["json_validation", "error_handling"],
            example_tasks=["Connect to annotation APIs", "Handle API responses"],
            guideline_keywords=["api", "integration", "service", "endpoint", "connection"]
        )

        # Domain Expertise
        self.skills["medical_knowledge"] = SkillDefinition(
            skill_id="medical_knowledge",
            name="Medical Domain Knowledge",
            description="Understanding of medical concepts and terminology",
            category=SkillCategory.DOMAIN_EXPERTISE,
            ai_compatibility=AgentCompatibility.HUMAN_PREFERRED,
            human_compatibility=AgentCompatibility.HUMAN_ONLY,
            requires_certification=True,
            requires_domain_knowledge=True,
            requires_judgment=True,
            typical_ai_accuracy=0.75,
            typical_human_accuracy=0.95,
            ai_processing_speed="medium",
            human_processing_speed="slow",
            example_tasks=["Review medical annotations", "Validate diagnoses"],
            guideline_keywords=["medical", "clinical", "diagnosis", "healthcare", "patient"]
        )

        self.skills["legal_knowledge"] = SkillDefinition(
            skill_id="legal_knowledge",
            name="Legal Domain Knowledge",
            description="Understanding of legal concepts and regulatory requirements",
            category=SkillCategory.DOMAIN_EXPERTISE,
            ai_compatibility=AgentCompatibility.HUMAN_PREFERRED,
            human_compatibility=AgentCompatibility.HUMAN_ONLY,
            requires_certification=True,
            requires_domain_knowledge=True,
            requires_judgment=True,
            typical_ai_accuracy=0.70,
            typical_human_accuracy=0.95,
            ai_processing_speed="medium",
            human_processing_speed="slow",
            example_tasks=["Review legal documents", "Ensure compliance"],
            guideline_keywords=["legal", "compliance", "regulation", "law", "contract"]
        )

        # Creative Skills
        self.skills["creative_problem_solving"] = SkillDefinition(
            skill_id="creative_problem_solving",
            name="Creative Problem Solving",
            description="Generate innovative solutions to complex problems",
            category=SkillCategory.CREATIVE,
            ai_compatibility=AgentCompatibility.HUMAN_PREFERRED,
            human_compatibility=AgentCompatibility.HUMAN_ONLY,
            requires_creativity=True,
            requires_judgment=True,
            typical_ai_accuracy=0.60,
            typical_human_accuracy=0.85,
            ai_processing_speed="slow",
            human_processing_speed="medium",
            complementary_skills=["analytical_thinking", "domain_expertise"],
            example_tasks=["Handle edge cases", "Design new workflows"],
            guideline_keywords=["creative", "innovative", "problem", "solution", "edge case"]
        )

        self.skills["subjective_evaluation"] = SkillDefinition(
            skill_id="subjective_evaluation",
            name="Subjective Evaluation",
            description="Evaluate content requiring subjective judgment",
            category=SkillCategory.CREATIVE,
            ai_compatibility=AgentCompatibility.HUMAN_PREFERRED,
            human_compatibility=AgentCompatibility.HUMAN_ONLY,
            requires_creativity=True,
            requires_judgment=True,
            typical_ai_accuracy=0.65,
            typical_human_accuracy=0.90,
            ai_processing_speed="medium",
            human_processing_speed="medium",
            example_tasks=["Rate content quality", "Assess appropriateness"],
            guideline_keywords=["subjective", "judgment", "opinion", "evaluate", "assess"]
        )

        # Linguistic Skills
        self.skills["text_analysis"] = SkillDefinition(
            skill_id="text_analysis",
            name="Text Analysis",
            description="Analyze and understand textual content",
            category=SkillCategory.LINGUISTIC,
            ai_compatibility=AgentCompatibility.AI_PREFERRED,
            human_compatibility=AgentCompatibility.BOTH_CAPABLE,
            requires_judgment=True,
            typical_ai_accuracy=0.85,
            typical_human_accuracy=0.90,
            ai_processing_speed="fast",
            human_processing_speed="medium",
            complementary_skills=["language_skills", "pattern_recognition"],
            example_tasks=["Analyze sentiment", "Extract entities"],
            guideline_keywords=["text", "analysis", "content", "language", "sentiment"]
        )

        self.skills["language_skills"] = SkillDefinition(
            skill_id="language_skills",
            name="Language Skills",
            description="Proficiency in language understanding and generation",
            category=SkillCategory.LINGUISTIC,
            ai_compatibility=AgentCompatibility.BOTH_CAPABLE,
            human_compatibility=AgentCompatibility.HUMAN_PREFERRED,
            requires_creativity=True,
            typical_ai_accuracy=0.80,
            typical_human_accuracy=0.95,
            ai_processing_speed="fast",
            human_processing_speed="medium",
            example_tasks=["Translate content", "Generate descriptions"],
            guideline_keywords=["language", "translate", "grammar", "writing", "communication"]
        )

        # Mathematical Skills
        self.skills["statistical_modeling"] = SkillDefinition(
            skill_id="statistical_modeling",
            name="Statistical Modeling",
            description="Create and apply statistical models",
            category=SkillCategory.MATHEMATICAL,
            ai_compatibility=AgentCompatibility.AI_PREFERRED,
            human_compatibility=AgentCompatibility.BOTH_CAPABLE,
            requires_judgment=False,
            typical_ai_accuracy=0.95,
            typical_human_accuracy=0.88,
            ai_processing_speed="fast",
            human_processing_speed="slow",
            prerequisite_skills=["statistics", "data_analysis"],
            example_tasks=["Build accuracy models", "Calculate confidence intervals"],
            guideline_keywords=["statistical", "model", "analysis", "calculation", "metrics"]
        )

        # Quality Assurance
        self.skills["quality_control"] = SkillDefinition(
            skill_id="quality_control",
            name="Quality Control",
            description="Systematic quality monitoring and control",
            category=SkillCategory.QUALITY_ASSURANCE,
            ai_compatibility=AgentCompatibility.BOTH_CAPABLE,
            human_compatibility=AgentCompatibility.HUMAN_PREFERRED,
            requires_judgment=True,
            typical_ai_accuracy=0.88,
            typical_human_accuracy=0.92,
            ai_processing_speed="fast",
            human_processing_speed="medium",
            complementary_skills=["accuracy_analysis", "consistency_analysis"],
            example_tasks=["Monitor annotation quality", "Enforce standards"],
            guideline_keywords=["quality", "control", "monitor", "standard", "compliance"]
        )

        self.skills["consistency_analysis"] = SkillDefinition(
            skill_id="consistency_analysis",
            name="Consistency Analysis",
            description="Analyze consistency across annotations and annotators",
            category=SkillCategory.QUALITY_ASSURANCE,
            ai_compatibility=AgentCompatibility.AI_PREFERRED,
            human_compatibility=AgentCompatibility.BOTH_CAPABLE,
            requires_judgment=True,
            typical_ai_accuracy=0.90,
            typical_human_accuracy=0.85,
            ai_processing_speed="fast",
            human_processing_speed="medium",
            prerequisite_skills=["data_analysis", "pattern_recognition"],
            example_tasks=["Check inter-annotator agreement", "Identify inconsistencies"],
            guideline_keywords=["consistency", "agreement", "uniform", "standard", "variation"]
        )

        # Add more skills as needed...

    def _build_indices(self):
        """Build search indices for efficient lookup"""

        # Category index
        for skill_id, skill in self.skills.items():
            if skill.category not in self._category_index:
                self._category_index[skill.category] = set()
            self._category_index[skill.category].add(skill_id)

        # Keyword index
        for skill_id, skill in self.skills.items():
            for keyword in skill.guideline_keywords:
                if keyword not in self._keyword_index:
                    self._keyword_index[keyword] = set()
                self._keyword_index[keyword].add(skill_id)

    def find_skills_by_keywords(self, text: str) -> List[SkillDefinition]:
        """Find skills based on text keywords"""
        text_lower = text.lower()
        matching_skills = set()

        for keyword, skill_ids in self._keyword_index.items():
            if keyword in text_lower:
                matching_skills.update(skill_ids)

        return [self.skills[skill_id] for skill_id in matching_skills]

    def find_skills_by_category(self, category: SkillCategory) -> List[SkillDefinition]:
        """Find all skills in a category"""
        skill_ids = self._category_index.get(category, set())
        return [self.skills[skill_id] for skill_id in skill_ids]

    def get_human_preferred_skills(self) -> List[SkillDefinition]:
        """Get skills where humans are preferred or required"""
        return [
            skill for skill in self.skills.values()
            if skill.human_compatibility in [AgentCompatibility.HUMAN_ONLY, AgentCompatibility.HUMAN_PREFERRED]
        ]

    def get_ai_preferred_skills(self) -> List[SkillDefinition]:
        """Get skills where AI is preferred or required"""
        return [
            skill for skill in self.skills.values()
            if skill.ai_compatibility in [AgentCompatibility.AI_ONLY, AgentCompatibility.AI_PREFERRED]
        ]

    def recommend_agent_type(self, required_skills: List[str]) -> Dict[str, float]:
        """Recommend AI vs Human based on required skills"""

        if not required_skills:
            return {"ai": 0.5, "human": 0.5}

        ai_score = 0.0
        human_score = 0.0
        total_skills = 0

        for skill_id in required_skills:
            if skill_id in self.skills:
                skill = self.skills[skill_id]
                total_skills += 1

                # Score based on compatibility
                if skill.ai_compatibility == AgentCompatibility.AI_ONLY:
                    ai_score += 1.0
                elif skill.ai_compatibility == AgentCompatibility.AI_PREFERRED:
                    ai_score += 0.8
                    human_score += 0.2
                elif skill.ai_compatibility == AgentCompatibility.BOTH_CAPABLE:
                    ai_score += 0.5
                    human_score += 0.5
                elif skill.ai_compatibility == AgentCompatibility.HUMAN_PREFERRED:
                    ai_score += 0.2
                    human_score += 0.8
                elif skill.ai_compatibility == AgentCompatibility.HUMAN_ONLY:
                    human_score += 1.0

                # Boost human score for skills requiring creativity/judgment
                if skill.requires_creativity or skill.requires_judgment:
                    human_score += 0.2

                # Boost human score for domain expertise
                if skill.requires_domain_knowledge or skill.requires_certification:
                    human_score += 0.3

        if total_skills == 0:
            return {"ai": 0.5, "human": 0.5}

        # Normalize scores
        ai_normalized = ai_score / total_skills
        human_normalized = human_score / total_skills

        total = ai_normalized + human_normalized
        if total > 0:
            ai_normalized /= total
            human_normalized /= total

        return {
            "ai": round(ai_normalized, 3),
            "human": round(human_normalized, 3)
        }

    def extract_skills_from_guideline_text(self, guideline_text: str) -> List[str]:
        """Extract required skills from guideline text"""

        # Find skills by keywords
        matching_skills = self.find_skills_by_keywords(guideline_text)

        # Convert to skill IDs
        skill_ids = [skill.skill_id for skill in matching_skills]

        # Remove duplicates and sort by relevance
        unique_skills = list(set(skill_ids))

        # Sort by how many keywords matched (basic relevance)
        def relevance_score(skill_id):
            skill = self.skills[skill_id]
            return sum(1 for keyword in skill.guideline_keywords
                      if keyword in guideline_text.lower())

        unique_skills.sort(key=relevance_score, reverse=True)

        return unique_skills

    def get_skill_compatibility_matrix(self) -> Dict[str, Dict[str, str]]:
        """Get compatibility matrix for all skills"""

        matrix = {}
        for skill_id, skill in self.skills.items():
            matrix[skill_id] = {
                "ai_compatibility": skill.ai_compatibility.value,
                "human_compatibility": skill.human_compatibility.value,
                "requires_judgment": skill.requires_judgment,
                "requires_creativity": skill.requires_creativity,
                "requires_certification": skill.requires_certification
            }

        return matrix


# Global taxonomy instance
_global_taxonomy = None

def get_skillset_taxonomy() -> SkillsetTaxonomy:
    """Get global skillset taxonomy instance"""
    global _global_taxonomy
    if _global_taxonomy is None:
        _global_taxonomy = SkillsetTaxonomy()
    return _global_taxonomy


def analyze_guideline_requirements(guideline_text: str) -> Dict[str, Any]:
    """Analyze guideline text and provide human/AI recommendations"""

    taxonomy = get_skillset_taxonomy()

    # Extract required skills
    required_skills = taxonomy.extract_skills_from_guideline_text(guideline_text)

    # Get agent type recommendations
    agent_recommendations = taxonomy.recommend_agent_type(required_skills)

    # Get skill details
    skill_details = []
    for skill_id in required_skills:
        if skill_id in taxonomy.skills:
            skill = taxonomy.skills[skill_id]
            skill_details.append({
                "skill_id": skill_id,
                "name": skill.name,
                "category": skill.category.value,
                "ai_compatibility": skill.ai_compatibility.value,
                "human_compatibility": skill.human_compatibility.value,
                "requires_judgment": skill.requires_judgment,
                "requires_creativity": skill.requires_creativity,
                "typical_ai_accuracy": skill.typical_ai_accuracy,
                "typical_human_accuracy": skill.typical_human_accuracy
            })

    return {
        "required_skills": required_skills,
        "skill_details": skill_details,
        "agent_recommendations": agent_recommendations,
        "reasoning": _generate_reasoning(skill_details, agent_recommendations)
    }


def _generate_reasoning(skill_details: List[Dict], recommendations: Dict[str, float]) -> List[str]:
    """Generate human-readable reasoning for recommendations"""

    reasoning = []

    if recommendations["human"] > 0.7:
        reasoning.append("Human workers recommended due to:")
        human_factors = []
        for skill in skill_details:
            if skill["requires_judgment"]:
                human_factors.append(f"- {skill['name']} requires human judgment")
            if skill["requires_creativity"]:
                human_factors.append(f"- {skill['name']} requires creativity")
            if skill["human_compatibility"] in ["human_only", "human_preferred"]:
                human_factors.append(f"- {skill['name']} better suited for humans")
        reasoning.extend(human_factors)

    elif recommendations["ai"] > 0.7:
        reasoning.append("AI agents recommended due to:")
        ai_factors = []
        for skill in skill_details:
            if skill["ai_compatibility"] in ["ai_only", "ai_preferred"]:
                ai_factors.append(f"- {skill['name']} well-suited for AI")
            if skill["typical_ai_accuracy"] and skill["typical_ai_accuracy"] > 0.9:
                ai_factors.append(f"- AI shows high accuracy ({skill['typical_ai_accuracy']:.1%}) for {skill['name']}")
        reasoning.extend(ai_factors)

    else:
        reasoning.append("Hybrid approach recommended:")
        reasoning.append("- Mix of AI and human capabilities needed")
        reasoning.append("- Consider AI for initial processing, human for review")

    return reasoning
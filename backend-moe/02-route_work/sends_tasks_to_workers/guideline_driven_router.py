"""
Guideline-Driven Router - Routing Based on Guideline Specifications
==================================================================

Routes tasks to human workers or AI agents based on explicit guideline instructions.
Interprets guideline text to determine optimal human/AI distribution.

Key Features:
- Parses guideline text for human/AI assignment rules
- Maps guideline requirements to specific skills
- Routes based on explicit instructions vs. task characteristics
- Maintains audit trail of guideline-based decisions
"""

import re
import asyncio
from typing import Dict, List, Any, Optional, Tuple, Set
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
import logging

from ..core.task import Task
from ..core.skillset_taxonomy import get_skillset_taxonomy, analyze_guideline_requirements
from ..experts.base import UnifiedExpert, ExpertCapability
from ..experts.human_worker_adapter import HumanWorkerExpert
from ..routing.smart_person_finder import SmartPersonFinder
from ..core.settings_keeper import get_config

logger = logging.getLogger(__name__)


class GuidelineInstruction(Enum):
    """Types of guideline instructions for work distribution"""
    HUMAN_REQUIRED = "human_required"
    AI_REQUIRED = "ai_required"
    HUMAN_PREFERRED = "human_preferred"
    AI_PREFERRED = "ai_preferred"
    HYBRID_REQUIRED = "hybrid_required"
    NO_PREFERENCE = "no_preference"


@dataclass
class GuidelineRule:
    """A parsed rule from guidelines"""
    rule_id: str
    text: str
    instruction: GuidelineInstruction
    conditions: List[str] = field(default_factory=list)
    required_skills: List[str] = field(default_factory=list)
    confidence: float = 0.8
    source_line: Optional[str] = None


@dataclass
class RoutingDecision:
    """Decision made by guideline-driven router"""
    selected_experts: List[UnifiedExpert]
    decision_type: str  # "guideline_explicit", "skill_based", "fallback"
    applied_rules: List[GuidelineRule]
    reasoning: List[str]
    confidence: float
    guideline_compliance: bool


class GuidelineParser:
    """Parses guideline text to extract routing rules"""

    def __init__(self):
        # Patterns for detecting human requirements
        self.human_required_patterns = [
            r"human.*(required|must|shall|mandatory)",
            r"(requires?|needs?|demands?)\s+human",
            r"manual\s+(review|validation|check)",
            r"human\s+(expert|specialist|review)",
            r"certified\s+professional",
            r"medical\s+professional",
            r"legal\s+expert"
        ]

        # Patterns for detecting AI requirements
        self.ai_required_patterns = [
            r"automat(e|ed|ic)\s+(processing|analysis)",
            r"AI\s+(agent|system|processing)",
            r"machine\s+learning",
            r"algorithmic\s+(processing|analysis)",
            r"system\s+(automated|automatic)"
        ]

        # Patterns for preferences (less strong than requirements)
        self.human_preferred_patterns = [
            r"prefer\s+human",
            r"human\s+preferred",
            r"ideally\s+human",
            r"should\s+be\s+human",
            r"better\s+with\s+human"
        ]

        self.ai_preferred_patterns = [
            r"prefer\s+(AI|automated|automatic)",
            r"(AI|automated)\s+preferred",
            r"ideally\s+(automated|AI)",
            r"should\s+be\s+(automated|AI)",
            r"better\s+with\s+(AI|automation)"
        ]

        # Patterns for hybrid requirements
        self.hybrid_patterns = [
            r"(AI|automated).*(human|manual).*(review|validation)",
            r"(human|manual).*(AI|automated).*(support|assistance)",
            r"combination\s+of\s+(AI|automated)\s+and\s+human",
            r"hybrid\s+(approach|processing|system)"
        ]

        # Domain-specific keywords
        self.domain_keywords = {
            "medical": ["medical", "clinical", "health", "patient", "diagnosis"],
            "legal": ["legal", "law", "regulation", "compliance", "contract"],
            "financial": ["financial", "money", "payment", "fraud", "risk"],
            "safety": ["safety", "security", "critical", "dangerous", "hazard"]
        }

    def parse_guidelines(self, guideline_text: str) -> List[GuidelineRule]:
        """Parse guideline text to extract routing rules"""

        rules = []
        lines = guideline_text.split('\n')

        for i, line in enumerate(lines):
            line_rules = self._parse_line(line, f"line_{i+1}")
            rules.extend(line_rules)

        return rules

    def _parse_line(self, line: str, line_id: str) -> List[GuidelineRule]:
        """Parse a single line for routing rules"""

        rules = []
        line_lower = line.lower()

        # Check for human requirements
        if self._matches_patterns(line_lower, self.human_required_patterns):
            rule = GuidelineRule(
                rule_id=f"{line_id}_human_required",
                text=line.strip(),
                instruction=GuidelineInstruction.HUMAN_REQUIRED,
                conditions=self._extract_conditions(line),
                required_skills=self._extract_skills(line),
                confidence=0.9,
                source_line=line
            )
            rules.append(rule)

        # Check for AI requirements
        elif self._matches_patterns(line_lower, self.ai_required_patterns):
            rule = GuidelineRule(
                rule_id=f"{line_id}_ai_required",
                text=line.strip(),
                instruction=GuidelineInstruction.AI_REQUIRED,
                conditions=self._extract_conditions(line),
                required_skills=self._extract_skills(line),
                confidence=0.9,
                source_line=line
            )
            rules.append(rule)

        # Check for hybrid requirements
        elif self._matches_patterns(line_lower, self.hybrid_patterns):
            rule = GuidelineRule(
                rule_id=f"{line_id}_hybrid",
                text=line.strip(),
                instruction=GuidelineInstruction.HYBRID_REQUIRED,
                conditions=self._extract_conditions(line),
                required_skills=self._extract_skills(line),
                confidence=0.8,
                source_line=line
            )
            rules.append(rule)

        # Check for preferences
        elif self._matches_patterns(line_lower, self.human_preferred_patterns):
            rule = GuidelineRule(
                rule_id=f"{line_id}_human_preferred",
                text=line.strip(),
                instruction=GuidelineInstruction.HUMAN_PREFERRED,
                conditions=self._extract_conditions(line),
                required_skills=self._extract_skills(line),
                confidence=0.7,
                source_line=line
            )
            rules.append(rule)

        elif self._matches_patterns(line_lower, self.ai_preferred_patterns):
            rule = GuidelineRule(
                rule_id=f"{line_id}_ai_preferred",
                text=line.strip(),
                instruction=GuidelineInstruction.AI_PREFERRED,
                conditions=self._extract_conditions(line),
                required_skills=self._extract_skills(line),
                confidence=0.7,
                source_line=line
            )
            rules.append(rule)

        return rules

    def _matches_patterns(self, text: str, patterns: List[str]) -> bool:
        """Check if text matches any of the patterns"""
        return any(re.search(pattern, text, re.IGNORECASE) for pattern in patterns)

    def _extract_conditions(self, line: str) -> List[str]:
        """Extract conditions from guideline line"""
        conditions = []

        # Domain detection
        line_lower = line.lower()
        for domain, keywords in self.domain_keywords.items():
            if any(keyword in line_lower for keyword in keywords):
                conditions.append(f"domain:{domain}")

        # Task type detection
        if re.search(r"annotat(e|ion)", line_lower):
            conditions.append("task_type:annotation")
        elif re.search(r"classif(y|ication)", line_lower):
            conditions.append("task_type:classification")
        elif re.search(r"validat(e|ion)", line_lower):
            conditions.append("task_type:validation")
        elif re.search(r"analys(is|e)", line_lower):
            conditions.append("task_type:analysis")

        # Quality requirements
        if re.search(r"high.*(quality|accuracy)", line_lower):
            conditions.append("quality:high")
        elif re.search(r"critical", line_lower):
            conditions.append("priority:critical")

        return conditions

    def _extract_skills(self, line: str) -> List[str]:
        """Extract required skills from guideline line"""
        taxonomy = get_skillset_taxonomy()
        return taxonomy.extract_skills_from_guideline_text(line)


class GuidelineDrivenRouter:
    """Router that makes decisions based on guideline instructions"""

    def __init__(self, guidelines: Optional[str] = None):
        self.guidelines = guidelines or ""
        self.parser = GuidelineParser()
        self.meta_router = SmartPersonFinder()  # Fallback router

        # Parse guidelines once at initialization
        self.parsed_rules = self.parser.parse_guidelines(self.guidelines)

        logger.info(f"Parsed {len(self.parsed_rules)} rules from guidelines")

    def update_guidelines(self, new_guidelines: str):
        """Update guidelines and reparse rules"""
        self.guidelines = new_guidelines
        self.parsed_rules = self.parser.parse_guidelines(self.guidelines)
        logger.info(f"Updated guidelines - parsed {len(self.parsed_rules)} rules")

    async def route_task(self, task: Task, available_experts: List[UnifiedExpert]) -> RoutingDecision:
        """Route task based on guideline rules"""

        logger.info(f"Routing task {task.task_id} using guideline-driven approach")

        # Step 1: Find applicable rules
        applicable_rules = self._find_applicable_rules(task)

        if applicable_rules:
            # Step 2: Route based on guideline rules
            decision = await self._route_by_guidelines(task, available_experts, applicable_rules)
            decision.decision_type = "guideline_explicit"
            decision.guideline_compliance = True

        else:
            # Step 3: Fallback to skill-based routing
            decision = await self._route_by_skills(task, available_experts)
            decision.decision_type = "skill_based"
            decision.guideline_compliance = False

        logger.info(f"Guideline router decision: {decision.decision_type}, selected {len(decision.selected_experts)} experts")

        return decision

    def _find_applicable_rules(self, task: Task) -> List[GuidelineRule]:
        """Find rules that apply to the current task"""

        applicable_rules = []

        for rule in self.parsed_rules:
            if self._rule_applies_to_task(rule, task):
                applicable_rules.append(rule)

        # Sort by confidence (most confident rules first)
        applicable_rules.sort(key=lambda r: r.confidence, reverse=True)

        return applicable_rules

    def _rule_applies_to_task(self, rule: GuidelineRule, task: Task) -> bool:
        """Check if a rule applies to the given task"""

        # Check conditions
        for condition in rule.conditions:
            if ":" in condition:
                condition_type, condition_value = condition.split(":", 1)

                if condition_type == "domain" and task.domain != condition_value:
                    return False
                elif condition_type == "task_type":
                    task_type_str = task.task_type.value if hasattr(task.task_type, 'value') else str(task.task_type)
                    if task_type_str != condition_value:
                        return False
                elif condition_type == "priority":
                    priority_str = task.priority.value if hasattr(task.priority, 'value') else str(task.priority)
                    if priority_str != condition_value:
                        return False

        # If no specific conditions, rule applies
        return True

    async def _route_by_guidelines(
        self,
        task: Task,
        available_experts: List[UnifiedExpert],
        applicable_rules: List[GuidelineRule]
    ) -> RoutingDecision:
        """Route based on guideline rules"""

        # Determine instruction from rules
        instruction = self._determine_instruction(applicable_rules)

        # Separate human and AI experts
        human_experts = [e for e in available_experts if isinstance(e, HumanWorkerExpert)]
        ai_experts = [e for e in available_experts if not isinstance(e, HumanWorkerExpert)]

        selected_experts = []
        reasoning = []

        if instruction == GuidelineInstruction.HUMAN_REQUIRED:
            # Must use human workers
            if human_experts:
                # Find best human expert based on skills
                selected_experts = await self._select_human_experts(task, human_experts, applicable_rules)
                reasoning.append("Guidelines require human workers for this task")
            else:
                # No human workers available - this is a compliance issue
                reasoning.append("Guidelines require human workers but none available")
                selected_experts = []

        elif instruction == GuidelineInstruction.AI_REQUIRED:
            # Must use AI agents
            if ai_experts:
                selected_experts = await self._select_ai_experts(task, ai_experts, applicable_rules)
                reasoning.append("Guidelines require AI agents for this task")
            else:
                reasoning.append("Guidelines require AI agents but none available")
                selected_experts = []

        elif instruction == GuidelineInstruction.HYBRID_REQUIRED:
            # Must use both human and AI
            ai_selection = await self._select_ai_experts(task, ai_experts, applicable_rules) if ai_experts else []
            human_selection = await self._select_human_experts(task, human_experts, applicable_rules) if human_experts else []
            selected_experts = ai_selection + human_selection
            reasoning.append("Guidelines require hybrid AI+human approach")

        elif instruction == GuidelineInstruction.HUMAN_PREFERRED:
            # Prefer human but can fallback to AI
            if human_experts:
                selected_experts = await self._select_human_experts(task, human_experts, applicable_rules)
                reasoning.append("Guidelines prefer human workers")
            else:
                selected_experts = await self._select_ai_experts(task, ai_experts, applicable_rules)
                reasoning.append("Guidelines prefer human workers but using AI fallback")

        elif instruction == GuidelineInstruction.AI_PREFERRED:
            # Prefer AI but can fallback to human
            if ai_experts:
                selected_experts = await self._select_ai_experts(task, ai_experts, applicable_rules)
                reasoning.append("Guidelines prefer AI agents")
            else:
                selected_experts = await self._select_human_experts(task, human_experts, applicable_rules)
                reasoning.append("Guidelines prefer AI agents but using human fallback")

        # Calculate confidence based on rule strength and availability
        confidence = self._calculate_confidence(applicable_rules, selected_experts, instruction)

        return RoutingDecision(
            selected_experts=selected_experts,
            decision_type="guideline_explicit",
            applied_rules=applicable_rules,
            reasoning=reasoning,
            confidence=confidence,
            guideline_compliance=len(selected_experts) > 0
        )

    async def _route_by_skills(self, task: Task, available_experts: List[UnifiedExpert]) -> RoutingDecision:
        """Route based on skill analysis when no explicit guidelines"""

        # Use skill taxonomy to analyze task
        task_str = f"{task.task_type} {task.domain} {task.data}"
        skill_analysis = analyze_guideline_requirements(task_str)

        # Get AI vs human recommendation
        ai_score = skill_analysis["agent_recommendations"]["ai"]
        human_score = skill_analysis["agent_recommendations"]["human"]

        # Route using meta-learning router as base
        meta_selection = await self.meta_router.route_task(task, available_experts)

        reasoning = [
            f"No explicit guidelines found",
            f"Skill analysis: AI {ai_score:.2f}, Human {human_score:.2f}",
            f"Required skills: {', '.join(skill_analysis['required_skills'][:3])}"
        ]
        reasoning.extend(skill_analysis["reasoning"][:2])

        return RoutingDecision(
            selected_experts=meta_selection,
            decision_type="skill_based",
            applied_rules=[],
            reasoning=reasoning,
            confidence=max(ai_score, human_score),
            guideline_compliance=False
        )

    def _determine_instruction(self, rules: List[GuidelineRule]) -> GuidelineInstruction:
        """Determine overall instruction from multiple rules"""

        if not rules:
            return GuidelineInstruction.NO_PREFERENCE

        # Priority order: REQUIRED > HYBRID > PREFERRED
        required_instructions = [r for r in rules if "REQUIRED" in r.instruction.value]
        if required_instructions:
            # Return highest confidence required instruction
            return max(required_instructions, key=lambda r: r.confidence).instruction

        hybrid_instructions = [r for r in rules if r.instruction == GuidelineInstruction.HYBRID_REQUIRED]
        if hybrid_instructions:
            return GuidelineInstruction.HYBRID_REQUIRED

        # Return highest confidence preference
        return max(rules, key=lambda r: r.confidence).instruction

    async def _select_human_experts(
        self,
        task: Task,
        human_experts: List[HumanWorkerExpert],
        rules: List[GuidelineRule]
    ) -> List[UnifiedExpert]:
        """Select best human experts based on skills and availability"""

        if not human_experts:
            return []

        # Get required skills from rules
        all_required_skills = set()
        for rule in rules:
            all_required_skills.update(rule.required_skills)

        scored_experts = []

        for expert in human_experts:
            # Check if expert can handle task
            if not expert.can_handle_task(task.to_dict()):
                continue

            # Score based on skill match
            score = self._calculate_skill_match_score(expert, list(all_required_skills))

            # Check availability for human workers
            if hasattr(expert, 'worker_pool'):
                available_workers = expert.worker_pool.get_available_workers(
                    required_skills=list(all_required_skills),
                    required_domains=[task.domain]
                )
                if not available_workers:
                    continue

                # Boost score based on worker quality
                avg_rating = sum(w.average_rating for w in available_workers) / len(available_workers)
                score += (avg_rating - 3.0) * 0.1  # Boost for above-average workers

            scored_experts.append((expert, score))

        # Sort by score and select top experts
        scored_experts.sort(key=lambda x: x[1], reverse=True)

        # Usually select 1-2 human experts (they don't parallelize well)
        max_experts = min(2, len(scored_experts))
        selected = [expert for expert, score in scored_experts[:max_experts]]

        return selected

    async def _select_ai_experts(
        self,
        task: Task,
        ai_experts: List[UnifiedExpert],
        rules: List[GuidelineRule]
    ) -> List[UnifiedExpert]:
        """Select best AI experts based on capabilities"""

        if not ai_experts:
            return []

        # Get required skills from rules
        all_required_skills = set()
        for rule in rules:
            all_required_skills.update(rule.required_skills)

        scored_experts = []

        for expert in ai_experts:
            # Check if expert can handle task
            if not expert.can_handle_task(task.to_dict()):
                continue

            # Score based on capability match
            score = self._calculate_skill_match_score(expert, list(all_required_skills))

            # Add performance score
            if hasattr(expert, 'get_performance_score'):
                score += expert.get_performance_score() * 0.2

            scored_experts.append((expert, score))

        # Sort by score and select top experts
        scored_experts.sort(key=lambda x: x[1], reverse=True)

        # Select multiple AI experts (they can work in parallel)
        max_experts = min(3, len(scored_experts))
        selected = [expert for expert, score in scored_experts[:max_experts]]

        return selected

    def _calculate_skill_match_score(self, expert: UnifiedExpert, required_skills: List[str]) -> float:
        """Calculate how well expert matches required skills"""

        if not required_skills:
            return 0.5

        # Get expert capabilities
        if isinstance(expert, HumanWorkerExpert) and hasattr(expert, 'worker_pool'):
            # For human experts, check worker skills
            all_worker_skills = set()
            for worker in expert.worker_pool.workers.values():
                all_worker_skills.update(worker.skills)
            expert_skills = list(all_worker_skills)
        else:
            # For AI experts, use capabilities
            expert_skills = [cap.value for cap in expert.capabilities]

        # Calculate overlap
        expert_skills_set = set(expert_skills)
        required_skills_set = set(required_skills)

        if not required_skills_set:
            return 0.5

        overlap = len(expert_skills_set & required_skills_set)
        total_required = len(required_skills_set)

        return overlap / total_required

    def _calculate_confidence(
        self,
        rules: List[GuidelineRule],
        selected_experts: List[UnifiedExpert],
        instruction: GuidelineInstruction
    ) -> float:
        """Calculate confidence in routing decision"""

        if not rules:
            return 0.5

        # Base confidence from rules
        rule_confidence = sum(rule.confidence for rule in rules) / len(rules)

        # Penalty for not finding experts
        availability_factor = 1.0 if selected_experts else 0.3

        # Bonus for clear instructions
        instruction_bonus = 0.0
        if "REQUIRED" in instruction.value:
            instruction_bonus = 0.1

        final_confidence = rule_confidence * availability_factor + instruction_bonus

        return min(1.0, max(0.0, final_confidence))

    def get_guideline_summary(self) -> Dict[str, Any]:
        """Get summary of parsed guidelines"""

        instruction_counts = {}
        for rule in self.parsed_rules:
            instruction = rule.instruction.value
            instruction_counts[instruction] = instruction_counts.get(instruction, 0) + 1

        all_skills = set()
        for rule in self.parsed_rules:
            all_skills.update(rule.required_skills)

        return {
            "total_rules": len(self.parsed_rules),
            "instruction_breakdown": instruction_counts,
            "unique_skills": len(all_skills),
            "skills": list(all_skills),
            "guidelines_length": len(self.guidelines),
            "sample_rules": [
                {"text": rule.text, "instruction": rule.instruction.value, "confidence": rule.confidence}
                for rule in self.parsed_rules[:3]
            ]
        }


# Factory function
def create_guideline_router(guidelines: str) -> GuidelineDrivenRouter:
    """Create a guideline-driven router with specified guidelines"""
    return GuidelineDrivenRouter(guidelines)
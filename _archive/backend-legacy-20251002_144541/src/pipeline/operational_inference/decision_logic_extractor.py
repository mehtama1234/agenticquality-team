#!/usr/bin/env python3
"""
Decision Logic Extractor
=======================
Extracts decision trees, if-then rules, and disambiguation logic
from guideline documents. Critical for consistent annotation decisions.
"""

import re
from dataclasses import dataclass
from typing import List, Dict, Any, Optional, Tuple
from enum import Enum

class DecisionType(Enum):
    IF_THEN = "if_then_rule"
    DECISION_TREE = "decision_tree"
    CASE_BASED = "case_based"
    PRIORITY_RULE = "priority_rule"
    EXCEPTION = "exception_rule"

@dataclass
class DecisionRule:
    """Represents a single decision rule"""
    rule_type: DecisionType
    condition: str
    action: str
    else_action: Optional[str]
    priority: int
    confidence: float
    source_context: str

@dataclass
class DecisionTree:
    """Represents a decision tree structure"""
    tree_name: str
    root_condition: str
    branches: List[Dict[str, Any]]
    leaf_actions: List[str]
    depth: int

@dataclass
class DisambiguationRule:
    """Rule for handling ambiguous cases"""
    ambiguity_type: str
    resolution_method: str
    examples: List[str]
    fallback_action: str

@dataclass
class ExtractedDecisionLogic:
    """Complete extracted decision logic"""
    decision_rules: List[DecisionRule]
    decision_trees: List[DecisionTree]
    disambiguation_rules: List[DisambiguationRule]
    escalation_triggers: List[str]
    edge_cases: List[Dict[str, str]]
    confidence_score: float

class DecisionLogicExtractor:
    """Extracts decision logic and rules from guidelines"""

    def __init__(self):
        self.rule_patterns = self._initialize_rule_patterns()
        self.condition_patterns = self._initialize_condition_patterns()
        self.action_patterns = self._initialize_action_patterns()

    def _initialize_rule_patterns(self) -> Dict[str, str]:
        """Initialize patterns for detecting decision rules"""

        return {
            # If-then patterns
            "if_then": r'(?:if|when|where)\s+([^,]+),?\s*(?:then|should|must|will)\s+([^.]+)',

            # Unless/except patterns
            "unless": r'(?:unless|except)\s+([^,]+),?\s*(?:then)?\s*([^.]+)',

            # In case patterns
            "in_case": r'(?:in case of|in the event of)\s+([^,]+),?\s*([^.]+)',

            # Should/must patterns
            "should_must": r'([^.]+)\s+(?:should|must|shall)\s+([^.]+)',

            # Either-or patterns
            "either_or": r'(?:either)\s+([^,]+)\s+(?:or)\s+([^.]+)',

            # When-then patterns
            "when_then": r'(?:when)\s+([^,]+),?\s*(?:then)?\s*([^.]+)',

            # Conditional patterns
            "conditional": r'(?:provided that|given that|assuming)\s+([^,]+),?\s*([^.]+)'
        }

    def _initialize_condition_patterns(self) -> List[str]:
        """Initialize patterns for detecting conditions"""

        return [
            r'(?:if|when|where|provided|given|assuming)\s+([^,\n]+)',
            r'(?:in case of|in the event of)\s+([^,\n]+)',
            r'(?:whenever|wherever|unless)\s+([^,\n]+)',
            r'([^.]+)\s+(?:is|are|was|were|has|have)\s+(?:not|no)?\s*([^.]+)',
            r'(?:for|with)\s+([^,]+)\s+(?:that|which|who)',
            r'(?:all|any|some|none|each|every)\s+([^.]+)'
        ]

    def _initialize_action_patterns(self) -> List[str]:
        """Initialize patterns for detecting actions"""

        return [
            r'(?:then|should|must|will|shall)\s+([^.]+)',
            r'(?:annotate|mark|label|tag|classify)\s+(?:as|with)?\s*([^.]+)',
            r'(?:use|apply|follow|select|choose)\s+([^.]+)',
            r'(?:escalate|report|flag|alert)\s+([^.]+)',
            r'(?:skip|ignore|exclude|omit)\s+([^.]+)',
            r'(?:proceed|continue|stop|halt)\s+([^.]+)'
        ]

    def extract_decision_logic(self, text: str) -> ExtractedDecisionLogic:
        """
        Main extraction method for decision logic

        Args:
            text: Guideline text content

        Returns:
            Extracted decision logic and rules
        """

        print("🧠 EXTRACTING DECISION LOGIC")
        print("=" * 40)

        # Extract different types of rules
        decision_rules = self._extract_decision_rules(text)
        decision_trees = self._extract_decision_trees(text)
        disambiguation_rules = self._extract_disambiguation_rules(text)
        escalation_triggers = self._extract_escalation_triggers(text)
        edge_cases = self._extract_edge_cases(text)

        # Calculate confidence
        confidence = self._calculate_confidence(
            decision_rules, decision_trees, disambiguation_rules
        )

        result = ExtractedDecisionLogic(
            decision_rules=decision_rules,
            decision_trees=decision_trees,
            disambiguation_rules=disambiguation_rules,
            escalation_triggers=escalation_triggers,
            edge_cases=edge_cases,
            confidence_score=confidence
        )

        self._print_extraction_summary(result)

        return result

    def _extract_decision_rules(self, text: str) -> List[DecisionRule]:
        """Extract if-then and other decision rules"""

        rules = []
        text_lower = text.lower()

        for rule_type, pattern in self.rule_patterns.items():
            matches = re.findall(pattern, text_lower, re.IGNORECASE)

            for i, match in enumerate(matches):
                condition = match[0].strip() if isinstance(match, tuple) else match
                action = match[1].strip() if isinstance(match, tuple) and len(match) > 1 else ""

                # Determine rule type
                if 'if' in rule_type or 'when' in rule_type:
                    decision_type = DecisionType.IF_THEN
                elif 'either' in rule_type:
                    decision_type = DecisionType.CASE_BASED
                elif 'unless' in rule_type or 'except' in rule_type:
                    decision_type = DecisionType.EXCEPTION
                else:
                    decision_type = DecisionType.PRIORITY_RULE

                rules.append(DecisionRule(
                    rule_type=decision_type,
                    condition=condition,
                    action=action,
                    else_action=self._find_else_action(text, condition),
                    priority=i,
                    confidence=0.8,
                    source_context=self._get_context(text, condition)
                ))

        # Special case: Amazon PII multi-pass annotation rules
        if '3 independent annotation passes' in text.lower():
            rules.append(DecisionRule(
                rule_type=DecisionType.IF_THEN,
                condition="standard annotation case",
                action="perform 3 independent annotation passes",
                else_action="perform 2 passes if no adjudication needed",
                priority=0,
                confidence=0.9,
                source_context="Multi-pass annotation requirement"
            ))

        return rules

    def _extract_decision_trees(self, text: str) -> List[DecisionTree]:
        """Extract decision tree structures"""

        trees = []

        # Look for hierarchical decision structures
        # Pattern: numbered or bulleted lists with conditions
        list_pattern = r'(\d+\.|\*|\-)\s+(?:if|when)\s+([^,\n]+)'
        matches = re.findall(list_pattern, text, re.IGNORECASE)

        if len(matches) > 2:  # Need at least 3 items for a tree
            branches = []
            for marker, condition in matches:
                branches.append({
                    "condition": condition.strip(),
                    "action": self._find_action_for_condition(text, condition)
                })

            trees.append(DecisionTree(
                tree_name="Annotation Decision Tree",
                root_condition="Start annotation",
                branches=branches,
                leaf_actions=[b["action"] for b in branches],
                depth=len(branches)
            ))

        return trees

    def _extract_disambiguation_rules(self, text: str) -> List[DisambiguationRule]:
        """Extract rules for handling ambiguous cases"""

        rules = []

        # Patterns for ambiguity
        ambiguity_keywords = [
            'unclear', 'ambiguous', 'uncertain', 'conflicting',
            'edge case', 'corner case', 'special case',
            'exception', 'borderline', 'questionable'
        ]

        for keyword in ambiguity_keywords:
            if keyword in text.lower():
                context = self._get_context(text, keyword)

                # Extract resolution method
                resolution = ""
                if 'escalate' in context.lower():
                    resolution = "Escalate to senior reviewer"
                elif 'skip' in context.lower():
                    resolution = "Skip and flag for review"
                elif 'default' in context.lower():
                    resolution = "Use default classification"
                else:
                    resolution = "Apply most conservative interpretation"

                rules.append(DisambiguationRule(
                    ambiguity_type=keyword,
                    resolution_method=resolution,
                    examples=self._extract_examples(context),
                    fallback_action="Flag for manual review"
                ))

        # Special case: PII ambiguity rules
        if 'pii' in text.lower():
            rules.append(DisambiguationRule(
                ambiguity_type="PII classification uncertainty",
                resolution_method="When uncertain if data is PII, treat as PII",
                examples=["Business names vs personal names", "Public vs private info"],
                fallback_action="Classify as PII to be safe"
            ))

        return rules

    def _extract_escalation_triggers(self, text: str) -> List[str]:
        """Extract conditions that trigger escalation"""

        triggers = []

        escalation_keywords = [
            'escalate', 'report', 'alert', 'notify',
            'contact', 'inform', 'raise', 'flag'
        ]

        for keyword in escalation_keywords:
            pattern = f'{keyword}[^.]*\\.'
            matches = re.findall(pattern, text, re.IGNORECASE)
            triggers.extend([match.strip() for match in matches])

        # Add specific triggers from Amazon guideline
        if 'send annotation questions to' in text.lower():
            triggers.append("Send annotation questions to client for clarification")

        return triggers

    def _extract_edge_cases(self, text: str) -> List[Dict[str, str]]:
        """Extract edge cases and their handling"""

        edge_cases = []

        # Pattern for edge case descriptions
        edge_patterns = [
            r'(?:edge case|corner case|special case):\s*([^.]+)',
            r'(?:exception|except when):\s*([^.]+)',
            r'(?:note|important|warning):\s*([^.]+)'
        ]

        for pattern in edge_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                edge_cases.append({
                    "case": match.strip(),
                    "handling": self._find_handling_for_case(text, match)
                })

        return edge_cases

    def _find_else_action(self, text: str, condition: str) -> Optional[str]:
        """Find the else/otherwise action for a condition"""

        # Look for else/otherwise near the condition
        condition_pos = text.lower().find(condition.lower())
        if condition_pos == -1:
            return None

        context = text[condition_pos:condition_pos + 500]

        else_patterns = [
            r'(?:else|otherwise)\s*([^.]+)',
            r'(?:if not|when not)\s*([^.]+)',
            r'(?:alternatively)\s*([^.]+)'
        ]

        for pattern in else_patterns:
            match = re.search(pattern, context, re.IGNORECASE)
            if match:
                return match.group(1).strip()

        return None

    def _find_action_for_condition(self, text: str, condition: str) -> str:
        """Find the action associated with a condition"""

        condition_pos = text.lower().find(condition.lower())
        if condition_pos == -1:
            return "No action specified"

        # Look after the condition for action words
        context = text[condition_pos + len(condition):condition_pos + len(condition) + 200]

        for pattern in self.action_patterns:
            match = re.search(pattern, context, re.IGNORECASE)
            if match:
                return match.group(1).strip()

        return "See guidelines for action"

    def _find_handling_for_case(self, text: str, case: str) -> str:
        """Find how an edge case should be handled"""

        case_pos = text.lower().find(case.lower())
        if case_pos == -1:
            return "Handle according to guidelines"

        context = text[case_pos:case_pos + 200]

        # Look for handling instructions
        if 'should' in context.lower():
            should_match = re.search(r'should\s+([^.]+)', context, re.IGNORECASE)
            if should_match:
                return should_match.group(1).strip()

        return "Requires special handling"

    def _extract_examples(self, text: str) -> List[str]:
        """Extract examples from text"""

        examples = []

        example_patterns = [
            r'(?:e\.g\.|for example|such as|like)\s*([^.]+)',
            r'(?:example:|examples:)\s*([^.]+)',
            r'"([^"]+)"'  # Quoted examples
        ]

        for pattern in example_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            examples.extend([match.strip() for match in matches][:3])  # Limit to 3

        return examples

    def _get_context(self, text: str, keyword: str, window: int = 200) -> str:
        """Get context around a keyword"""

        keyword_pos = text.lower().find(keyword.lower())
        if keyword_pos == -1:
            return ""

        start = max(0, keyword_pos - window // 2)
        end = min(len(text), keyword_pos + window // 2)

        return text[start:end].strip()

    def _calculate_confidence(self, rules: List[DecisionRule],
                            trees: List[DecisionTree],
                            disambiguations: List[DisambiguationRule]) -> float:
        """Calculate confidence score for extraction"""

        confidence = 0.0

        # Points for finding rules
        if rules:
            confidence += min(0.4, len(rules) * 0.05)

        # Points for decision trees
        if trees:
            confidence += 0.2

        # Points for disambiguation rules
        if disambiguations:
            confidence += min(0.2, len(disambiguations) * 0.05)

        # Bonus for completeness
        if rules and trees and disambiguations:
            confidence += 0.2

        return min(confidence, 1.0)

    def _print_extraction_summary(self, result: ExtractedDecisionLogic):
        """Print extraction summary"""

        print(f"\n📋 EXTRACTION SUMMARY:")
        print(f"  Decision Rules: {len(result.decision_rules)}")
        print(f"  Decision Trees: {len(result.decision_trees)}")
        print(f"  Disambiguation Rules: {len(result.disambiguation_rules)}")
        print(f"  Escalation Triggers: {len(result.escalation_triggers)}")
        print(f"  Edge Cases: {len(result.edge_cases)}")
        print(f"  Confidence: {result.confidence_score:.2f}")


# Test function
def test_decision_logic_extractor():
    """Test decision logic extraction with Amazon PII-like content"""

    sample_text = """
    Annotation Guidelines:

    If the text contains personal information, mark it as PII.
    When uncertain whether something is PII, treat it as PII.

    Each row of data should receive 3 independent annotation passes,
    or 2 passes in cases where no adjudication is needed.

    If annotators disagree on classification, escalate to senior QA.
    When a name appears with a title (Dr., Mr., Mrs.), include the title in the annotation.

    Special cases:
    - Business names should not be marked as PII unless they contain a person's name
    - Public figures' names are still considered PII
    - Email addresses are always PII, regardless of domain

    The vendor is encouraged to send annotation questions to AWS for clarification.

    Edge case: When text contains partial information (like just a first name),
    mark it as PII only if it could identify a specific person.

    If quality drops below threshold, immediately alert the team lead.
    """

    extractor = DecisionLogicExtractor()
    result = extractor.extract_decision_logic(sample_text)

    print("\n🔍 DETAILED RESULTS:")

    print("\n📌 Decision Rules:")
    for rule in result.decision_rules[:5]:
        print(f"  • IF: {rule.condition}")
        print(f"    THEN: {rule.action}")
        if rule.else_action:
            print(f"    ELSE: {rule.else_action}")
        print(f"    Type: {rule.rule_type.value}")
        print()

    print("🔄 Disambiguation Rules:")
    for rule in result.disambiguation_rules:
        print(f"  • Ambiguity: {rule.ambiguity_type}")
        print(f"    Resolution: {rule.resolution_method}")
        if rule.examples:
            print(f"    Examples: {', '.join(rule.examples[:2])}")
        print()

    print("🚨 Escalation Triggers:")
    for trigger in result.escalation_triggers[:3]:
        print(f"  • {trigger}")

    return result


if __name__ == "__main__":
    test_decision_logic_extractor()
#!/usr/bin/env python3
"""
Extraction Completeness Checker
===============================
Performs multiple checks to ensure we've extracted everything important
from a guideline. Identifies gaps and missed information.
"""

import re
from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional, Tuple
from enum import Enum

class ExtractionCategory(Enum):
    """Categories of information that should be extracted"""
    QUALITY_METRICS = "quality_metrics"
    DATA_FORMATS = "data_formats"
    WORKFLOW_PHASES = "workflow_phases"
    DECISION_LOGIC = "decision_logic"
    TEAM_REQUIREMENTS = "team_requirements"
    TOOL_SPECIFICATIONS = "tool_specifications"
    TRAINING_MATERIALS = "training_materials"
    COMPLIANCE_RULES = "compliance_rules"
    ERROR_HANDLING = "error_handling"
    INTEGRATION_SPECS = "integration_specs"
    ESCALATION_PATHS = "escalation_paths"
    VALIDATION_RULES = "validation_rules"
    EXAMPLES = "examples"
    EDGE_CASES = "edge_cases"
    GLOSSARY = "glossary"

@dataclass
class MissedInformation:
    """Information that was likely missed during extraction"""
    category: ExtractionCategory
    indicator: str  # The text that suggests this info exists
    context: str  # Surrounding text
    importance: str  # Critical, High, Medium, Low
    confidence: float  # How confident we are this was missed

@dataclass
class CompletenessReport:
    """Complete report on extraction completeness"""
    categories_checked: Dict[ExtractionCategory, bool]
    missed_information: List[MissedInformation]
    completeness_score: float
    extraction_coverage: Dict[str, float]
    unexplored_sections: List[str]
    suspicious_patterns: List[str]
    recommendations: List[str]

class ExtractionCompletenessChecker:
    """Checks if guideline extraction is complete"""

    def __init__(self):
        self.category_indicators = self._initialize_category_indicators()
        self.section_markers = self._initialize_section_markers()
        self.importance_indicators = self._initialize_importance_indicators()

    def _initialize_category_indicators(self) -> Dict[ExtractionCategory, List[str]]:
        """Keywords that indicate each category of information"""

        return {
            ExtractionCategory.QUALITY_METRICS: [
                'threshold', 'accuracy', 'percentage', '%', 'score',
                'metric', 'measure', 'quality', 'performance', 'target'
            ],
            ExtractionCategory.DATA_FORMATS: [
                'json', 'xml', 'format', 'schema', 'structure', 'field',
                'key', 'value', 'type', 'index', 'array', 'object'
            ],
            ExtractionCategory.WORKFLOW_PHASES: [
                'phase', 'stage', 'step', 'process', 'workflow', 'pipeline',
                'pilot', 'benchmark', 'production', 'iteration'
            ],
            ExtractionCategory.DECISION_LOGIC: [
                'if', 'then', 'when', 'should', 'must', 'rule',
                'decide', 'determine', 'choice', 'condition', 'criteria'
            ],
            ExtractionCategory.TEAM_REQUIREMENTS: [
                'team', 'role', 'annotator', 'reviewer', 'qa', 'lead',
                'person', 'resource', 'staff', 'hire', 'coordinator'
            ],
            ExtractionCategory.TOOL_SPECIFICATIONS: [
                'tool', 'platform', 'software', 'system', 'interface',
                'capability', 'feature', 'requirement', 'specification'
            ],
            ExtractionCategory.TRAINING_MATERIALS: [
                'training', 'example', 'sample', 'tutorial', 'guide',
                'learn', 'teach', 'demonstrate', 'practice', 'exercise'
            ],
            ExtractionCategory.COMPLIANCE_RULES: [
                'compliance', 'privacy', 'security', 'regulation', 'policy',
                'standard', 'requirement', 'legal', 'gdpr', 'hipaa'
            ],
            ExtractionCategory.ERROR_HANDLING: [
                'error', 'mistake', 'incorrect', 'wrong', 'issue',
                'problem', 'failure', 'exception', 'invalid', 'bug'
            ],
            ExtractionCategory.INTEGRATION_SPECS: [
                'api', 'endpoint', 'integration', 'interface', 'connect',
                'submit', 'receive', 'send', 'response', 'request'
            ],
            ExtractionCategory.ESCALATION_PATHS: [
                'escalate', 'report', 'alert', 'notify', 'contact',
                'raise', 'flag', 'senior', 'supervisor', 'manager'
            ],
            ExtractionCategory.VALIDATION_RULES: [
                'validate', 'verify', 'check', 'confirm', 'ensure',
                'assert', 'test', 'audit', 'review', 'inspect'
            ],
            ExtractionCategory.EXAMPLES: [
                'example', 'e.g.', 'for instance', 'such as', 'like',
                'sample', 'demonstration', 'illustration', 'scenario'
            ],
            ExtractionCategory.EDGE_CASES: [
                'edge case', 'corner case', 'special case', 'exception',
                'unusual', 'rare', 'uncommon', 'outlier', 'boundary'
            ],
            ExtractionCategory.GLOSSARY: [
                'glossary', 'definition', 'terminology', 'vocabulary',
                'abbreviation', 'acronym', 'meaning', 'refers to'
            ]
        }

    def _initialize_section_markers(self) -> List[str]:
        """Common section headers in guidelines"""

        return [
            r'^\d+\.?\s+\w+',  # Numbered sections
            r'^[A-Z][^.]*:$',  # Title with colon
            r'^#{1,3}\s+\w+',  # Markdown headers
            r'^\*{2,}.*\*{2,}$',  # Bold sections
            r'^[A-Z\s]{3,}$',  # ALL CAPS HEADERS
            'introduction', 'overview', 'requirements', 'specifications',
            'guidelines', 'instructions', 'process', 'workflow',
            'quality', 'metrics', 'examples', 'appendix', 'glossary'
        ]

    def _initialize_importance_indicators(self) -> Dict[str, str]:
        """Words that indicate importance level"""

        return {
            "critical": ['critical', 'essential', 'mandatory', 'required', 'must'],
            "high": ['important', 'significant', 'should', 'key', 'primary'],
            "medium": ['recommended', 'suggested', 'preferred', 'typical', 'common'],
            "low": ['optional', 'may', 'could', 'minor', 'additional']
        }

    def check_completeness(self,
                          guideline_text: str,
                          extracted_data: Dict[str, Any]) -> CompletenessReport:
        """
        Main method to check extraction completeness

        Args:
            guideline_text: Original guideline text
            extracted_data: What was extracted from the guideline

        Returns:
            Comprehensive completeness report
        """

        print("🔍 CHECKING EXTRACTION COMPLETENESS")
        print("=" * 50)

        # Check each category
        categories_checked = self._check_all_categories(guideline_text, extracted_data)

        # Find missed information
        missed_info = self._find_missed_information(guideline_text, extracted_data)

        # Find unexplored sections
        unexplored = self._find_unexplored_sections(guideline_text, extracted_data)

        # Find suspicious patterns
        suspicious = self._find_suspicious_patterns(guideline_text, extracted_data)

        # Calculate completeness score
        completeness = self._calculate_completeness_score(
            categories_checked, missed_info, unexplored
        )

        # Calculate category coverage
        coverage = self._calculate_category_coverage(guideline_text, extracted_data)

        # Generate recommendations
        recommendations = self._generate_recommendations(
            categories_checked, missed_info, unexplored
        )

        report = CompletenessReport(
            categories_checked=categories_checked,
            missed_information=missed_info,
            completeness_score=completeness,
            extraction_coverage=coverage,
            unexplored_sections=unexplored,
            suspicious_patterns=suspicious,
            recommendations=recommendations
        )

        self._print_report(report)

        return report

    def _check_all_categories(self, text: str, extracted: Dict[str, Any]) -> Dict[ExtractionCategory, bool]:
        """Check if each category was extracted"""

        results = {}
        text_lower = text.lower()

        for category, indicators in self.category_indicators.items():
            # Check if this category exists in the guideline
            exists_in_guideline = any(indicator in text_lower for indicator in indicators)

            # Check if we extracted it
            extracted_key = category.value
            was_extracted = (
                extracted_key in extracted and
                extracted.get(extracted_key) and
                len(str(extracted.get(extracted_key))) > 10
            )

            # Special checks for specific categories
            if category == ExtractionCategory.QUALITY_METRICS:
                was_extracted = was_extracted or any(
                    key for key in extracted.keys()
                    if 'threshold' in key.lower() or 'accuracy' in key.lower()
                )
            elif category == ExtractionCategory.DATA_FORMATS:
                was_extracted = was_extracted or any(
                    key for key in extracted.keys()
                    if 'schema' in key.lower() or 'format' in key.lower()
                )

            results[category] = was_extracted if exists_in_guideline else None

        return results

    def _find_missed_information(self, text: str, extracted: Dict[str, Any]) -> List[MissedInformation]:
        """Find specific information that was likely missed"""

        missed = []
        text_lower = text.lower()
        extracted_str = str(extracted).lower()

        # Check for percentages not extracted
        percentages = re.findall(r'(\d+)%', text)
        for pct in percentages:
            if pct not in extracted_str:
                context = self._get_context(text, f"{pct}%")
                missed.append(MissedInformation(
                    category=ExtractionCategory.QUALITY_METRICS,
                    indicator=f"{pct}% threshold",
                    context=context,
                    importance=self._assess_importance(context),
                    confidence=0.8
                ))

        # Check for JSON/code blocks not extracted
        code_blocks = re.findall(r'```[^`]+```|{[^}]+}', text)
        for block in code_blocks:
            if len(block) > 20 and block[:50] not in extracted_str:
                missed.append(MissedInformation(
                    category=ExtractionCategory.DATA_FORMATS,
                    indicator="Code/JSON block",
                    context=block[:100] + "...",
                    importance="high",
                    confidence=0.9
                ))

        # Check for numbered lists (potential workflows)
        numbered_lists = re.findall(r'^\d+\.\s+[^\n]+', text, re.MULTILINE)
        if len(numbered_lists) > 3:
            list_text = ' '.join(numbered_lists[:3])
            if list_text[:50] not in extracted_str:
                missed.append(MissedInformation(
                    category=ExtractionCategory.WORKFLOW_PHASES,
                    indicator="Numbered workflow steps",
                    context=list_text[:150],
                    importance="medium",
                    confidence=0.7
                ))

        # Check for examples with arrows (→)
        arrow_examples = re.findall(r'[^→]+→[^→\n]+', text)
        for example in arrow_examples:
            if example[:30] not in extracted_str:
                missed.append(MissedInformation(
                    category=ExtractionCategory.EXAMPLES,
                    indicator="Example with arrow",
                    context=example[:100],
                    importance="high",
                    confidence=0.85
                ))

        # Check for "must" and "should" rules
        must_rules = re.findall(r'[^.]*\bmust\b[^.]*\.', text_lower)
        for rule in must_rules:
            if rule[:30] not in extracted_str:
                missed.append(MissedInformation(
                    category=ExtractionCategory.DECISION_LOGIC,
                    indicator="Must rule",
                    context=rule[:150],
                    importance="critical",
                    confidence=0.9
                ))

        return missed

    def _find_unexplored_sections(self, text: str, extracted: Dict[str, Any]) -> List[str]:
        """Find sections of the guideline that weren't explored"""

        unexplored = []
        lines = text.split('\n')
        extracted_str = str(extracted).lower()

        current_section = None
        section_content = []

        for line in lines:
            # Check if this is a section header
            is_header = any(
                re.match(pattern, line, re.IGNORECASE)
                for pattern in self.section_markers[:5]
            ) or any(
                marker in line.lower()
                for marker in self.section_markers[5:]
            )

            if is_header:
                # Process previous section
                if current_section and section_content:
                    section_text = ' '.join(section_content)
                    # Check if any substantial part of this section was extracted
                    if len(section_text) > 100:
                        sample = section_text[:100].lower()
                        if sample not in extracted_str and not any(
                            word in extracted_str
                            for word in sample.split()[:5]
                        ):
                            unexplored.append(f"{current_section}: {section_text[:150]}...")

                current_section = line.strip()
                section_content = []
            else:
                section_content.append(line)

        return unexplored

    def _find_suspicious_patterns(self, text: str, extracted: Dict[str, Any]) -> List[str]:
        """Find patterns that suggest important missed content"""

        suspicious = []

        # Tables (multiple lines with | or tabs)
        if text.count('|') > 10 or text.count('\t') > 20:
            if 'table' not in str(extracted).lower():
                suspicious.append("Document contains tables that may not be fully extracted")

        # Formulas or calculations
        if re.search(r'[+\-*/=].*\d+.*[+\-*/=]', text):
            suspicious.append("Document contains formulas or calculations")

        # URLs or links
        urls = re.findall(r'https?://[^\s]+', text)
        if urls and 'url' not in str(extracted).lower():
            suspicious.append(f"Document contains {len(urls)} URLs/links")

        # Repeated patterns (suggests structured data)
        lines = text.split('\n')
        line_patterns = {}
        for line in lines:
            # Create pattern by replacing numbers with N and words with W
            pattern = re.sub(r'\d+', 'N', line)
            pattern = re.sub(r'\b[a-zA-Z]+\b', 'W', pattern)
            line_patterns[pattern] = line_patterns.get(pattern, 0) + 1

        for pattern, count in line_patterns.items():
            if count > 5 and len(pattern) > 10:
                suspicious.append(f"Repeated pattern found {count} times (structured data)")
                break

        # Long sections without extraction
        sections = text.split('\n\n')
        for section in sections:
            if len(section) > 500:
                # Check if this section contributed to extraction
                sample_words = section.split()[:10]
                if not any(word in str(extracted) for word in sample_words):
                    suspicious.append(f"Long section ({len(section)} chars) appears unprocessed")
                    break

        return suspicious

    def _calculate_completeness_score(self,
                                     categories: Dict[ExtractionCategory, bool],
                                     missed: List[MissedInformation],
                                     unexplored: List[str]) -> float:
        """Calculate overall completeness score"""

        score = 100.0

        # Deduct for missing categories
        for category, was_extracted in categories.items():
            if was_extracted is False:  # Exists but not extracted
                score -= 5

        # Deduct for missed information
        for miss in missed:
            if miss.importance == "critical":
                score -= 3
            elif miss.importance == "high":
                score -= 2
            elif miss.importance == "medium":
                score -= 1
            else:
                score -= 0.5

        # Deduct for unexplored sections
        score -= len(unexplored) * 2

        return max(0, score)

    def _calculate_category_coverage(self, text: str, extracted: Dict[str, Any]) -> Dict[str, float]:
        """Calculate extraction coverage for each category"""

        coverage = {}
        text_lower = text.lower()

        for category, indicators in self.category_indicators.items():
            # Count indicators in text
            text_count = sum(text_lower.count(ind) for ind in indicators)

            # Count indicators captured in extraction
            extracted_str = str(extracted).lower()
            extracted_count = sum(extracted_str.count(ind) for ind in indicators)

            if text_count > 0:
                coverage[category.value] = min(100, (extracted_count / text_count) * 100)
            else:
                coverage[category.value] = 0

        return coverage

    def _assess_importance(self, text: str) -> str:
        """Assess importance level of text"""

        text_lower = text.lower()

        for level, indicators in self.importance_indicators.items():
            if any(ind in text_lower for ind in indicators):
                return level

        return "medium"

    def _get_context(self, text: str, target: str, window: int = 100) -> str:
        """Get context around target text"""

        idx = text.find(target)
        if idx == -1:
            return ""

        start = max(0, idx - window // 2)
        end = min(len(text), idx + len(target) + window // 2)

        return text[start:end].strip()

    def _generate_recommendations(self,
                                 categories: Dict[ExtractionCategory, bool],
                                 missed: List[MissedInformation],
                                 unexplored: List[str]) -> List[str]:
        """Generate specific recommendations for improvement"""

        recommendations = []

        # Check for missing critical categories
        critical_missing = [
            cat for cat, extracted in categories.items()
            if extracted is False and cat in [
                ExtractionCategory.QUALITY_METRICS,
                ExtractionCategory.DATA_FORMATS,
                ExtractionCategory.DECISION_LOGIC
            ]
        ]

        if critical_missing:
            recommendations.append(
                f"Priority: Extract {', '.join(c.value for c in critical_missing)}"
            )

        # Check for high-importance missed items
        critical_misses = [m for m in missed if m.importance == "critical"]
        if critical_misses:
            recommendations.append(
                f"Critical: {len(critical_misses)} critical rules/thresholds missed"
            )

        # Check for unexplored sections
        if len(unexplored) > 3:
            recommendations.append(
                f"Explore {len(unexplored)} unprocessed sections"
            )

        # Check specific patterns
        if any(m.category == ExtractionCategory.EXAMPLES for m in missed):
            recommendations.append(
                "Add example extraction for training materials"
            )

        if any(m.category == ExtractionCategory.DATA_FORMATS for m in missed):
            recommendations.append(
                "Enhance JSON/schema extraction capabilities"
            )

        # General recommendations
        if not recommendations:
            if len(missed) > 5:
                recommendations.append("Review extraction patterns - multiple items missed")
            else:
                recommendations.append("Extraction appears comprehensive")

        return recommendations

    def _print_report(self, report: CompletenessReport):
        """Print the completeness report"""

        print(f"\n📊 COMPLETENESS REPORT")
        print("=" * 50)

        print(f"\n✅ Categories Extracted:")
        for category, extracted in report.categories_checked.items():
            if extracted is not None:
                status = "✅" if extracted else "❌"
                print(f"  {status} {category.value}")

        if report.missed_information:
            print(f"\n⚠️  Missed Information ({len(report.missed_information)} items):")
            for miss in report.missed_information[:5]:
                print(f"  • {miss.category.value}: {miss.indicator}")
                print(f"    Importance: {miss.importance}")
                print(f"    Context: {miss.context[:80]}...")

        if report.unexplored_sections:
            print(f"\n❓ Unexplored Sections ({len(report.unexplored_sections)}):")
            for section in report.unexplored_sections[:3]:
                print(f"  • {section[:100]}...")

        if report.suspicious_patterns:
            print(f"\n🔍 Suspicious Patterns:")
            for pattern in report.suspicious_patterns:
                print(f"  • {pattern}")

        print(f"\n📈 Category Coverage:")
        sorted_coverage = sorted(report.extraction_coverage.items(),
                                key=lambda x: x[1], reverse=True)
        for category, coverage in sorted_coverage[:5]:
            bar = "█" * int(coverage / 10) + "░" * (10 - int(coverage / 10))
            print(f"  {category:20} {bar} {coverage:.1f}%")

        print(f"\n💡 Recommendations:")
        for rec in report.recommendations:
            print(f"  • {rec}")

        print(f"\n🎯 COMPLETENESS SCORE: {report.completeness_score:.1f}%")


# Test function
def test_completeness_checker():
    """Test the completeness checker"""

    # Sample guideline text
    guideline = """
    Annotation Guidelines v1.0

    1. Quality Requirements
    - Accuracy: Must achieve 95% accuracy threshold
    - Completeness: All fields must be filled

    2. Data Format
    {
        "id": "string",
        "annotation": "string",
        "confidence": 0.95
    }

    3. Workflow
    Phase 1: Initial annotation
    Phase 2: Review
    Phase 3: Final validation

    4. Examples
    Input: "Hello world" → Output: "greeting"

    5. Escalation
    If uncertain, escalate to team lead.

    IMPORTANT: All data must be validated before submission.

    Note: This section about edge cases was not extracted.
    Special handling required for unicode characters.
    """

    # Simulated extraction (missing some things)
    extracted = {
        "quality_metrics": [{"accuracy": 0.95}],
        "workflow_phases": ["Phase 1", "Phase 2", "Phase 3"],
        # Missing: data_formats, examples, escalation, edge cases
    }

    checker = ExtractionCompletenessChecker()
    report = checker.check_completeness(guideline, extracted)

    return report


if __name__ == "__main__":
    test_completeness_checker()
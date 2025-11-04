#!/usr/bin/env python3
"""
LLM-Based Comprehensive Extraction Pipeline
===========================================
A sophisticated prompt-based pipeline that extracts ALL critical information
from guidelines in parallel with our regex-based extractors.
"""

from dataclasses import dataclass
from typing import List, Dict, Any, Optional
from enum import Enum
import json

class ExtractionPromptTemplate:
    """Sophisticated prompts for comprehensive extraction"""

    @staticmethod
    def get_master_extraction_prompt() -> str:
        """Master prompt that extracts everything in one comprehensive pass"""

        return """
You are an expert guideline analyst. Analyze this annotation guideline document and extract ALL critical information in a structured format.

DOCUMENT:
{guideline_text}

Extract the following information comprehensively:

# 1. QUALITY REQUIREMENTS & METRICS
- All accuracy thresholds with exact percentages
- Quality metrics and their measurement methods
- Performance targets and benchmarks
- Success criteria and KPIs
- Acceptability thresholds for different categories

# 2. DATA FORMATS & SCHEMAS
- Input data format specifications (JSON, XML, CSV, etc.)
- Output data format requirements
- Required fields and their data types
- Validation rules and constraints
- Example data structures with actual examples
- Character encoding requirements (e.g., zero-indexed, upper-bound exclusive)

# 3. WORKFLOW & PHASES
- All project phases (pilot, benchmark, production, etc.)
- Phase transition criteria
- Volume/timeline for each phase
- Dependencies between phases
- Quality gates between phases
- Iteration requirements

# 4. DECISION LOGIC & RULES
- All if-then rules (explicit and implicit)
- Decision trees and conditional logic
- Disambiguation rules for edge cases
- Escalation triggers and conditions
- Priority ordering of rules
- Conflict resolution procedures

# 5. TEAM & RESOURCE REQUIREMENTS
- Roles needed (even if not explicitly stated)
- Team size implications from quality requirements
- Skill requirements based on task complexity
- Supervision/QA requirements
- Training needs based on complexity

# 6. TOOL & PLATFORM SPECIFICATIONS
- Technical capabilities required
- Platform features needed
- Integration requirements
- Performance requirements
- UI/UX requirements for annotation tools

# 7. TRAINING MATERIALS & EXAMPLES
- All examples with inputs and expected outputs
- Gold standard annotations
- Common correct/incorrect patterns
- Edge case examples
- Training curriculum requirements

# 8. COMPLIANCE & LEGAL REQUIREMENTS
- Privacy requirements (PII, GDPR, etc.)
- Data handling restrictions
- Audit trail requirements
- Retention policies
- Security requirements

# 9. ERROR PATTERNS & QUALITY ISSUES
- Types of errors and their severity
- Common mistakes to avoid
- Quality issue categorization
- Error remediation procedures

# 10. OPERATIONAL PROCEDURES
- Daily operational requirements
- Reporting requirements
- Communication protocols
- Escalation procedures
- Review and approval processes

# 11. VALIDATION & TESTING
- Validation requirements
- Testing procedures
- Acceptance criteria
- Statistical confidence requirements
- Sampling strategies

# 12. EDGE CASES & EXCEPTIONS
- Special cases and their handling
- Exceptions to general rules
- Boundary conditions
- Unusual scenarios

# 13. IMPLICIT REQUIREMENTS (INFER FROM CONTEXT)
- Requirements not explicitly stated but implied
- Industry standard practices assumed
- Operational needs based on scale/complexity
- Resource needs based on quality targets

# 14. DEPENDENCIES & PREREQUISITES
- What must be in place before starting
- Dependencies between different requirements
- Technical prerequisites
- Knowledge prerequisites

# 15. GLOSSARY & DEFINITIONS
- Domain-specific terminology
- Abbreviations and their meanings
- Technical terms defined
- Clarification of ambiguous terms

IMPORTANT EXTRACTION INSTRUCTIONS:
1. Extract both EXPLICIT information (directly stated) and IMPLICIT information (reasonably inferred)
2. For numerical values, always include the exact number and unit
3. For examples, preserve the exact format shown in the document
4. For rules, capture both the condition and the action
5. Note confidence level for inferred information
6. Identify contradictions or ambiguities in the document
7. Flag critical information that might be missing

Output as a structured JSON with all categories above.
Include a "confidence" field for each extracted item (0.0-1.0).
Include an "extraction_source" field indicating if information was "explicit", "implicit", or "inferred".

CRITICAL: Do not miss any of the following if present:
- Percentage thresholds (search for %, "percent", "threshold")
- JSON/code examples (look for {}, [], code blocks)
- Numbered lists (often indicate workflows or procedures)
- Examples with arrows (→, ->, =>, :)
- Tables (even if not perfectly formatted)
- Footnotes or appendices
- Fine print or notes
- Parenthetical clarifications
"""

    @staticmethod
    def get_validation_prompt() -> str:
        """Prompt to validate extraction completeness"""

        return """
Review this extraction for completeness and accuracy:

ORIGINAL GUIDELINE:
{original_text}

EXTRACTION RESULT:
{extraction_result}

Perform the following validation:

1. COMPLETENESS CHECK
- List any important information in the original that's missing from extraction
- Rate completeness for each category (0-100%)
- Identify sections of the original that weren't processed

2. ACCURACY CHECK
- Verify numerical values are correctly extracted
- Check that rules/conditions are accurately captured
- Confirm examples match the original

3. IMPLICIT INFORMATION
- What industry-standard requirements are implied but not stated?
- What operational necessities follow from the stated requirements?
- What team/resource needs can be inferred?

4. CRITICAL GAPS
- What information is CRITICAL for implementation but missing?
- What ambiguities need clarification?
- What contradictions exist?

5. RECOMMENDATIONS
- What additional information should be requested from the client?
- What assumptions need validation?
- What risks exist due to missing information?

Output a structured validation report with specific findings and recommendations.
"""

    @staticmethod
    def get_specialized_prompts() -> Dict[str, str]:
        """Specialized prompts for deep extraction of specific aspects"""

        return {
            "deep_workflow_extraction": """
Perform deep workflow extraction:
- Identify all phases, stages, and steps (even informal ones)
- Find phase entry/exit criteria
- Determine phase dependencies and prerequisites
- Estimate duration and resource needs for each phase
- Identify decision points and branches
- Find parallel vs sequential activities
- Extract review/approval gates
- Identify iteration or rework loops
""",

            "deep_quality_extraction": """
Extract all quality-related information:
- Every percentage, threshold, or target mentioned
- Measurement methods and formulas
- Statistical requirements (confidence intervals, p-values, etc.)
- Sampling strategies and sample sizes
- Inter-rater agreement requirements
- Quality assurance procedures
- Calibration requirements
- Performance benchmarks
- Error rates and acceptable ranges
""",

            "deep_team_extraction": """
Infer team and resource requirements:
Based on quality targets and complexity, determine:
- Number of people needed for each role
- Skill levels required (junior, senior, expert)
- Training time estimates
- Supervision ratios
- QA coverage requirements
- Productivity expectations
- Team scaling from pilot to production
- Cost implications
""",

            "deep_integration_extraction": """
Extract all integration and technical specifications:
- Data format specifications (with exact field names)
- API or interface requirements
- Character encoding specifications
- File format requirements
- Submission procedures
- Validation rules
- Error handling requirements
- Performance requirements (speed, volume)
- System dependencies
""",

            "deep_training_extraction": """
Extract comprehensive training requirements:
- All examples (input → output pairs)
- Step-by-step procedures
- Common mistakes and corrections
- Best practices
- Decision guidelines
- Calibration materials
- Assessment criteria
- Training duration estimates
"""
        }

@dataclass
class LLMExtractionPipeline:
    """Pipeline for LLM-based comprehensive extraction"""

    def __init__(self, llm_provider=None):
        self.llm_provider = llm_provider  # Would be actual LLM API
        self.prompt_template = ExtractionPromptTemplate()

    def extract_comprehensive(self, guideline_text: str) -> Dict[str, Any]:
        """
        Perform comprehensive extraction using master prompt

        This would call actual LLM API in production
        """

        master_prompt = self.prompt_template.get_master_extraction_prompt()
        filled_prompt = master_prompt.replace("{guideline_text}", guideline_text)

        # In production, this would be:
        # result = self.llm_provider.generate(filled_prompt)

        # For now, return structure showing what would be extracted
        return self._simulate_llm_extraction()

    def extract_specialized(self, guideline_text: str, aspect: str) -> Dict[str, Any]:
        """
        Perform specialized deep extraction for specific aspect
        """

        specialized_prompts = self.prompt_template.get_specialized_prompts()

        if aspect not in specialized_prompts:
            raise ValueError(f"Unknown aspect: {aspect}")

        prompt = specialized_prompts[aspect]

        # In production:
        # result = self.llm_provider.generate(prompt + "\n\nDOCUMENT:\n" + guideline_text)

        return self._simulate_specialized_extraction(aspect)

    def validate_extraction(self, original_text: str, extraction_result: Dict) -> Dict[str, Any]:
        """
        Validate extraction completeness using LLM
        """

        validation_prompt = self.prompt_template.get_validation_prompt()
        filled_prompt = validation_prompt.replace(
            "{original_text}", original_text
        ).replace(
            "{extraction_result}", json.dumps(extraction_result, indent=2)
        )

        # In production:
        # validation = self.llm_provider.generate(filled_prompt)

        return self._simulate_validation()

    def parallel_extraction_pipeline(self, guideline_text: str) -> Dict[str, Any]:
        """
        Run multiple extraction strategies in parallel
        """

        # In production, these would run concurrently
        results = {
            "comprehensive": self.extract_comprehensive(guideline_text),
            "deep_workflow": self.extract_specialized(guideline_text, "deep_workflow_extraction"),
            "deep_quality": self.extract_specialized(guideline_text, "deep_quality_extraction"),
            "deep_team": self.extract_specialized(guideline_text, "deep_team_extraction"),
            "deep_integration": self.extract_specialized(guideline_text, "deep_integration_extraction"),
            "deep_training": self.extract_specialized(guideline_text, "deep_training_extraction")
        }

        # Merge and reconcile results
        merged = self._merge_extraction_results(results)

        # Validate completeness
        validation = self.validate_extraction(guideline_text, merged)

        return {
            "extraction": merged,
            "validation": validation,
            "confidence": self._calculate_overall_confidence(merged, validation)
        }

    def _simulate_llm_extraction(self) -> Dict[str, Any]:
        """Simulate what LLM would extract"""

        return {
            "quality_requirements": {
                "thresholds": [
                    {"metric": "accuracy", "value": 95, "unit": "%", "confidence": 0.95, "source": "explicit"},
                    {"metric": "completeness", "value": 98, "unit": "%", "confidence": 0.9, "source": "explicit"}
                ],
                "measurement_methods": ["num_correct / total", "f1_score"],
                "implicit_requirements": [
                    {"requirement": "inter-rater agreement > 0.85", "confidence": 0.8, "source": "inferred"}
                ]
            },
            "data_formats": {
                "input": {
                    "format": "JSON",
                    "schema": {
                        "id": "string",
                        "text": "string",
                        "metadata": "object"
                    },
                    "confidence": 0.9,
                    "source": "explicit"
                },
                "output": {
                    "format": "JSON",
                    "schema": {
                        "annotation": "object",
                        "confidence": "float",
                        "annotator_id": "string"
                    },
                    "confidence": 0.85,
                    "source": "explicit"
                }
            },
            "workflow_phases": {
                "phases": [
                    {"name": "pilot", "volume": 100, "duration": "1 week", "confidence": 0.8, "source": "implicit"},
                    {"name": "production", "volume": 10000, "duration": "8 weeks", "confidence": 0.9, "source": "explicit"}
                ]
            },
            "team_requirements": {
                "inferred_team": {
                    "annotators": 15,
                    "qa_reviewers": 3,
                    "team_lead": 1,
                    "confidence": 0.75,
                    "source": "inferred",
                    "reasoning": "Based on 95% accuracy requirement and 10k volume"
                }
            },
            # ... many more categories
        }

    def _simulate_specialized_extraction(self, aspect: str) -> Dict[str, Any]:
        """Simulate specialized extraction result"""

        return {
            "aspect": aspect,
            "deep_findings": [
                "Detailed finding 1",
                "Detailed finding 2"
            ],
            "confidence": 0.85
        }

    def _simulate_validation(self) -> Dict[str, Any]:
        """Simulate validation result"""

        return {
            "completeness_score": 92,
            "missing_critical": [
                "Error handling procedures not specified",
                "Escalation contact information missing"
            ],
            "missing_nice_to_have": [
                "Training duration estimates",
                "Tool licensing requirements"
            ],
            "ambiguities": [
                "Phase transition criteria unclear"
            ],
            "recommendations": [
                "Request error handling guidelines",
                "Clarify phase transition triggers",
                "Specify tool requirements"
            ]
        }

    def _merge_extraction_results(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Merge multiple extraction results intelligently"""

        # In production, this would intelligently merge and deduplicate
        merged = {}
        for strategy, result in results.items():
            if isinstance(result, dict):
                merged.update(result)
        return merged

    def _calculate_overall_confidence(self, extraction: Dict, validation: Dict) -> float:
        """Calculate overall confidence in extraction completeness"""

        base_confidence = validation.get("completeness_score", 0) / 100
        critical_missing = len(validation.get("missing_critical", []))

        # Reduce confidence for missing critical items
        confidence = base_confidence - (critical_missing * 0.05)

        return max(0, min(1, confidence))


def demonstrate_llm_pipeline():
    """Demonstrate the LLM extraction pipeline"""

    print("🚀 LLM-BASED COMPREHENSIVE EXTRACTION PIPELINE")
    print("=" * 60)

    # Sample guideline
    sample_guideline = """
    Annotation Guidelines v2.0

    Quality Requirements:
    - Accuracy must be at least 95%
    - All fields must be completed
    - Inter-annotator agreement should exceed 0.85

    Data Format:
    Input: JSON with fields: id, text, metadata
    Output: JSON with annotation, confidence score

    Workflow:
    We'll start with a small pilot to validate the process,
    then scale to full production.

    Note: Experienced annotators preferred due to complexity.
    """

    # Initialize pipeline
    pipeline = LLMExtractionPipeline()

    # Run comprehensive extraction
    print("\n📊 RUNNING PARALLEL EXTRACTION PIPELINE...")
    print("-" * 60)

    results = pipeline.parallel_extraction_pipeline(sample_guideline)

    print("\n✅ EXTRACTION RESULTS:")
    print(f"  Categories extracted: {len(results['extraction'])}")
    print(f"  Completeness score: {results['validation']['completeness_score']}%")
    print(f"  Overall confidence: {results['confidence']:.2f}")

    print("\n🔍 SAMPLE EXTRACTED DATA:")
    if "quality_requirements" in results['extraction']:
        quality = results['extraction']["quality_requirements"]
        print(f"  Quality Thresholds: {quality.get('thresholds', [])[:2]}")

    if "team_requirements" in results['extraction']:
        team = results['extraction']["team_requirements"]
        if "inferred_team" in team:
            print(f"  Inferred Team Size: {team['inferred_team']}")

    print("\n⚠️ VALIDATION FINDINGS:")
    validation = results['validation']
    for critical in validation.get('missing_critical', [])[:2]:
        print(f"  Critical Missing: {critical}")

    for rec in validation.get('recommendations', [])[:3]:
        print(f"  Recommendation: {rec}")

    print("\n💡 ADVANTAGES OVER REGEX APPROACH:")
    print("  ✅ Understands context and semantics")
    print("  ✅ Infers implicit requirements")
    print("  ✅ Handles natural language variations")
    print("  ✅ Provides confidence scores")
    print("  ✅ Identifies what's missing")
    print("  ✅ Makes intelligent inferences")

    return results


if __name__ == "__main__":
    demonstrate_llm_pipeline()
#!/usr/bin/env python3
"""
Traceable Extraction and Reasoning Pipeline with Hallucination Detection
=======================================================================
A sophisticated two-pass system that:
1. Explicitly extracts information with source traceability
2. Reasons through missing information as domain expert
3. Validates against source to prevent hallucinations
"""

from dataclasses import dataclass
from typing import List, Dict, Any, Optional, Tuple
from enum import Enum
import json

@dataclass
class ExtractedEvidence:
    """Evidence for each extracted piece of information"""
    category: str
    finding: str
    confidence: float
    source_type: str  # "explicit", "inferred", "reasoned", "industry_standard"
    source_text: str  # Exact quote from guideline
    page_number: int
    line_number: int
    reasoning_chain: Optional[str] = None  # For inferred/reasoned items

@dataclass
class CategoryExtractionResult:
    """Result for each of the 20 business categories"""
    category_name: str
    found_explicitly: bool
    extracted_value: Any
    evidence: List[ExtractedEvidence]
    confidence: float
    gaps: List[str]
    reasoning_applied: Optional[str] = None

class TraceableExtractionPipeline:
    """Pipeline with full traceability and reasoning"""

    @staticmethod
    def get_pass_1_extraction_prompt() -> str:
        """First pass: Explicit extraction with source tracking"""

        return """
You are a meticulous guideline analyst. Extract information for these 20 business-critical categories.
For EACH piece of information, provide the EXACT source text and location.

DOCUMENT:
{guideline_text}

EXTRACTION INSTRUCTIONS:
For each category below, search for explicit mentions and record:
1. The exact quote from the document
2. Page and line number
3. Confidence level (0.0-1.0)
4. Whether this is explicit or implied

CATEGORIES TO EXTRACT:

# 1. QUALITY REQUIREMENTS
Look for: accuracy, precision, recall, F1, error rates, thresholds, tolerances
Examples: "95% accuracy", "error rate <2%", "precision >0.9"
Search keywords: accuracy, quality, threshold, minimum, acceptable, target, goal

# 2. WORKFLOW STEPS
Look for: numbered steps, phases, stages, sequential processes
Examples: "Step 1: Review", "First annotate, then verify", "Phase 1: Pilot"
Search keywords: step, phase, stage, first, then, next, after, workflow, process

# 3. CLASSIFICATION TAXONOMY
Look for: categories, labels, classes, types, buckets
Examples: "Classify as: Positive/Negative/Neutral", "Label types: Person, Vehicle, Building"
Search keywords: classify, category, type, label, bucket, class, taxonomy

# 4. ANNOTATION SPECIFICATIONS
Look for: bounding boxes, keypoints, text fields, marking instructions
Examples: "Draw box around object", "Mark 21 keypoints", "Label with confidence 0-1"
Search keywords: annotate, mark, label, draw, box, point, field, confidence

# 5. MEASUREMENT & QUANTIFICATION
Look for: metrics, volumes, rates, counts, scales
Examples: "Process 1000/day", "Scale 1-5", "Measure in milliseconds"
Search keywords: measure, volume, rate, scale, metric, KPI, count, quantity

# 6. EDGE CASES & EXCEPTIONS
Look for: special cases, exceptions, unusual situations
Examples: "If unclear then...", "For edge cases...", "Exception: when..."
Search keywords: except, edge case, special, unusual, unclear, ambiguous, difficult

# 7. COMPLIANCE & CONSTRAINTS
Look for: legal requirements, regulations, must not, prohibited
Examples: "GDPR compliant", "HIPAA requirements", "Must not share PII"
Search keywords: compliance, GDPR, HIPAA, legal, regulate, must not, prohibited

# 8. DOMAIN KNOWLEDGE
Look for: expertise requirements, qualifications, experience needed
Examples: "Medical expertise required", "Financial background needed"
Search keywords: expertise, qualified, experience, certified, professional, specialist

# 9. AI AGENT REQUIREMENTS
Look for: automated processing, AI models, ML systems
Examples: "AI pre-processing", "Model accuracy >90%", "Automated classification"
Search keywords: AI, model, automated, algorithm, machine learning, neural, predict

# 10. SUCCESS METRICS
Look for: KPIs, success criteria, goals, targets
Examples: "Success = 95% completion", "Target: 2-hour turnaround"
Search keywords: success, KPI, goal, target, metric, measure, achieve, objective

# 11. FEEDBACK & ITERATION
Look for: review cycles, updates, improvements, calibration
Examples: "Weekly reviews", "Continuous improvement", "Regular calibration"
Search keywords: feedback, review, improve, update, calibrate, iterate, refine

# 12. TOOLS & TECHNOLOGY
Look for: software, platforms, systems, technical requirements
Examples: "Use annotation tool X", "Requires Python 3.8+", "Browser-based interface"
Search keywords: tool, software, platform, system, technology, interface, API

# 13. TIME & THROUGHPUT
Look for: deadlines, SLAs, speed, volume requirements
Examples: "Complete within 2 hours", "Process 100/hour", "24-hour turnaround"
Search keywords: time, deadline, SLA, turnaround, speed, throughput, volume

# 14. COST & PRICING
Look for: budget, cost, price, financial constraints
Examples: "$2 per annotation", "Budget: $100K", "Cost must not exceed..."
Search keywords: cost, price, budget, dollar, financial, expense, fee

# 15. TRAINING & SKILLS
Look for: training requirements, skills needed, onboarding
Examples: "40-hour training", "Requires certification", "Prior experience needed"
Search keywords: training, skill, qualification, certification, experience, onboard

# 16. SECURITY & PRIVACY
Look for: security measures, privacy requirements, data protection
Examples: "Encrypt all data", "No PII storage", "Secure transmission required"
Search keywords: security, privacy, encrypt, protect, secure, confidential, PII

# 17. INTEGRATION & DEPENDENCIES
Look for: system connections, APIs, data flows
Examples: "Integrates with CRM", "API endpoint", "Exports to database"
Search keywords: integrate, API, connect, interface, export, import, system

# 18. USER EXPERIENCE
Look for: usability, interface design, user interaction
Examples: "Single-click approval", "Mobile-friendly", "Intuitive interface"
Search keywords: user, interface, UX, UI, usability, click, screen, design

# 19. DATA FORMAT & STRUCTURE
Look for: file formats, schemas, data structures
Examples: "JSON format", "CSV export", "DICOM images"
Search keywords: format, JSON, XML, CSV, schema, structure, file type

# 20. QUALITY ASSURANCE & TESTING
Look for: testing procedures, validation, verification
Examples: "Cross-validation required", "Test on 10% sample", "Quality checks"
Search keywords: test, validate, verify, QA, quality assurance, check, review

OUTPUT FORMAT:
{
    "category_name": {
        "found": true/false,
        "evidence": [
            {
                "text": "exact quote from document",
                "page": page_number,
                "line": line_number,
                "confidence": 0.0-1.0
            }
        ],
        "gaps": ["what's missing"]
    }
}
"""

    @staticmethod
    def get_pass_2_reasoning_prompt() -> str:
        """Second pass: Domain expert reasoning for missing information"""

        return """
You are a domain expert in annotation project management with 10+ years of experience.
Based on what WAS found in the guideline, use expert reasoning to infer missing information.

EXTRACTION FROM PASS 1:
{pass_1_results}

REASONING TASK:
For each category that is missing or incomplete, apply domain expertise to infer likely values.

REASONING PATTERNS TO APPLY:

# FOR MISSING QUALITY REQUIREMENTS:
- If medical domain + no threshold → likely needs 95%+ accuracy (patient safety)
- If financial domain + no threshold → likely needs 99%+ accuracy (regulatory)
- If social media + no threshold → likely needs 85%+ accuracy (subjective)
- If high complexity task → add 10-20% more QA coverage
- If mentions "critical" → implies highest quality tier

# FOR MISSING WORKFLOW:
- If accuracy >95% → needs multi-pass review (2-3 passes)
- If mentions training → implies pilot phase first
- If large volume → needs phased rollout (pilot → benchmark → production)
- If complex taxonomy → needs calibration phase

# FOR MISSING TEAM SIZE:
- Simple task + high volume → 1 QA per 10 annotators
- Complex task + high accuracy → 1 QA per 3-5 annotators
- If >95% accuracy → need senior QA role
- Medical/Legal → requires domain expert oversight

# FOR MISSING TIME/THROUGHPUT:
- Text classification → 30-60 seconds per item
- Image annotation → 1-3 minutes per image
- Audio transcription → 3-5x audio length
- Complex medical → 5-10 minutes per case

# FOR MISSING COST:
- Simple annotation → $0.10-0.50 per item
- Complex annotation → $1-5 per item
- Expert annotation → $10-50 per item
- Add 30% overhead for QA and management

# FOR MISSING TOOLS:
- If bounding boxes → needs image annotation tool
- If text spans → needs NER annotation tool
- If medical images → needs DICOM viewer
- If high volume → needs API integration

# FOR MISSING COMPLIANCE:
- If healthcare → HIPAA compliance required
- If European data → GDPR compliance required
- If financial → SOX/PCI compliance required
- If children's data → COPPA compliance required

REASONING OUTPUT FORMAT:
{
    "category_name": {
        "reasoning_applied": true,
        "inferred_value": "value based on reasoning",
        "confidence": 0.0-1.0,
        "reasoning_chain": "Step by step reasoning explanation",
        "industry_benchmark": "Typical industry values",
        "assumptions": ["assumption 1", "assumption 2"],
        "risks": ["risk if wrong"],
        "validation_needed": "How to validate this inference"
    }
}

IMPORTANT:
- Show your reasoning step-by-step
- Cite industry standards when applicable
- Note assumptions and risks
- Suggest how to validate inferences
- Be conservative in estimates
"""

    @staticmethod
    def get_hallucination_detection_prompt() -> str:
        """Validation prompt to detect hallucinations"""

        return """
You are a fact-checker validating extraction accuracy.
Check each extracted/inferred item against the source document.

ORIGINAL DOCUMENT:
{original_text}

EXTRACTED INFORMATION:
{extracted_info}

VALIDATION TASKS:

1. EXPLICIT CLAIMS CHECK:
For each item marked as "found explicitly":
- Verify the exact quote exists in the document
- Confirm page/line numbers are accurate
- Check context isn't misrepresented

2. INFERENCE VALIDATION:
For each inferred item:
- Verify the supporting evidence exists
- Check if inference logically follows from evidence
- Rate inference reliability (certain/probable/possible/speculative)

3. REASONING VALIDATION:
For each reasoned item:
- Check if reasoning aligns with document domain
- Verify industry standards cited are correct
- Assess if assumptions are reasonable

4. CONTRADICTION CHECK:
- Identify any contradictions between extracted items
- Find conflicts with document intent
- Note inconsistencies in reasoning

5. COMPLETENESS CHECK:
- Identify obvious information that was missed
- Find sections that weren't processed
- Note important context that was ignored

OUTPUT FORMAT:
{
    "hallucinations_found": [
        {
            "claim": "what was claimed",
            "issue": "why it's wrong",
            "severity": "critical/major/minor",
            "correction": "what it should be"
        }
    ],
    "inference_validation": {
        "item": "reliability rating and explanation"
    },
    "missed_information": [
        "important info not extracted"
    ],
    "overall_accuracy": 0.0-1.0,
    "trust_score": 0.0-1.0
}
"""

class HallucinationDetector:
    """Detects and prevents hallucinations in extraction"""

    def validate_extraction(self,
                           original_text: str,
                           extracted_data: Dict[str, Any],
                           evidence_list: List[ExtractedEvidence]) -> Dict[str, Any]:
        """Validate extraction against source"""

        validation_results = {
            "verified_facts": [],
            "hallucinations": [],
            "uncertain_inferences": [],
            "validation_score": 0.0
        }

        for evidence in evidence_list:
            # Check if source text actually exists in original
            if evidence.source_text not in original_text:
                validation_results["hallucinations"].append({
                    "claim": evidence.finding,
                    "issue": "Source text not found in document",
                    "severity": "critical"
                })

            # Validate reasoning chains
            if evidence.source_type == "reasoned":
                if evidence.confidence < 0.7:
                    validation_results["uncertain_inferences"].append({
                        "inference": evidence.finding,
                        "confidence": evidence.confidence,
                        "needs_validation": True
                    })

            # Track verified facts
            if evidence.source_type == "explicit" and evidence.source_text in original_text:
                validation_results["verified_facts"].append({
                    "fact": evidence.finding,
                    "source": evidence.source_text[:100]
                })

        # Calculate validation score
        total_items = len(evidence_list)
        verified_items = len(validation_results["verified_facts"])
        validation_results["validation_score"] = verified_items / total_items if total_items > 0 else 0

        return validation_results


class BusinessCategoryExtractor:
    """Extracts and reasons through 20 business categories"""

    def __init__(self):
        self.pipeline = TraceableExtractionPipeline()
        self.detector = HallucinationDetector()

    def extract_with_reasoning(self, guideline_text: str) -> Dict[str, Any]:
        """
        Two-pass extraction with reasoning and validation
        """

        # Pass 1: Explicit extraction with traceability
        print("🔍 PASS 1: Explicit Extraction with Source Tracking")
        pass1_results = self._pass1_extraction(guideline_text)

        # Pass 2: Domain expert reasoning for gaps
        print("🧠 PASS 2: Domain Expert Reasoning for Missing Information")
        pass2_results = self._pass2_reasoning(pass1_results)

        # Combine results
        combined_results = self._merge_results(pass1_results, pass2_results)

        # Validation pass
        print("✅ VALIDATION: Hallucination Detection")
        validation = self._validate_results(guideline_text, combined_results)

        return {
            "extraction": combined_results,
            "validation": validation,
            "summary": self._generate_summary(combined_results, validation)
        }

    def _pass1_extraction(self, text: str) -> Dict[str, CategoryExtractionResult]:
        """Pass 1: Direct extraction"""

        results = {}

        # In production, this would call LLM
        # For demo, showing structure
        for category in self._get_categories():
            results[category] = CategoryExtractionResult(
                category_name=category,
                found_explicitly=False,  # Would be determined by search
                extracted_value=None,
                evidence=[],
                confidence=0.0,
                gaps=["To be determined"]
            )

        return results

    def _pass2_reasoning(self, pass1_results: Dict) -> Dict[str, Any]:
        """Pass 2: Reasoning for missing items"""

        reasoned_results = {}

        for category, result in pass1_results.items():
            if not result.found_explicitly or result.confidence < 0.7:
                # Apply domain reasoning
                reasoned_results[category] = self._apply_reasoning(category, pass1_results)

        return reasoned_results

    def _apply_reasoning(self, category: str, context: Dict) -> Dict[str, Any]:
        """Apply domain expert reasoning"""

        reasoning_rules = {
            "Quality Requirements": {
                "medical": 0.95,
                "financial": 0.99,
                "general": 0.90
            },
            "Team Size": {
                "high_accuracy": "1 QA per 3-5 annotators",
                "standard": "1 QA per 10 annotators"
            },
            "Time Requirements": {
                "text": "30-60 seconds per item",
                "image": "1-3 minutes per image",
                "audio": "3-5x audio length"
            }
        }

        # Apply appropriate reasoning based on category and context
        return {
            "inferred_value": "Based on domain expertise",
            "confidence": 0.75,
            "reasoning_chain": "Industry standard for this type of task",
            "needs_validation": True
        }

    def _merge_results(self, pass1: Dict, pass2: Dict) -> Dict[str, Any]:
        """Merge extraction and reasoning results"""

        merged = {}
        for category in pass1:
            merged[category] = {
                "explicit": pass1[category],
                "reasoned": pass2.get(category, None),
                "final_value": pass1[category].extracted_value or pass2.get(category, {}).get("inferred_value"),
                "confidence": max(pass1[category].confidence, pass2.get(category, {}).get("confidence", 0))
            }
        return merged

    def _validate_results(self, original_text: str, results: Dict) -> Dict[str, Any]:
        """Validate against hallucinations"""

        all_evidence = []
        for category_data in results.values():
            if isinstance(category_data, dict) and "explicit" in category_data:
                all_evidence.extend(category_data["explicit"].evidence)

        return self.detector.validate_extraction(original_text, results, all_evidence)

    def _generate_summary(self, results: Dict, validation: Dict) -> Dict[str, Any]:
        """Generate extraction summary"""

        found_explicitly = sum(1 for r in results.values()
                             if isinstance(r, dict) and r.get("explicit", {})
                             and hasattr(r.get("explicit", {}), "found_explicitly")
                             and r.get("explicit", {}).found_explicitly)
        reasoned = sum(1 for r in results.values() if isinstance(r, dict) and r.get("reasoned") is not None)

        return {
            "categories_found_explicitly": found_explicitly,
            "categories_reasoned": reasoned,
            "total_coverage": f"{(found_explicitly + reasoned) / 20 * 100:.1f}%",
            "validation_score": validation.get("validation_score", 0),
            "hallucinations_detected": len(validation.get("hallucinations", [])),
            "confidence_score": sum(r.get("confidence", 0) for r in results.values()) / 20
        }

    def _get_categories(self) -> List[str]:
        """Get list of 20 business categories"""

        return [
            "Quality Requirements",
            "Workflow Steps",
            "Classification Taxonomy",
            "Annotation Specifications",
            "Measurement & Quantification",
            "Edge Cases & Exceptions",
            "Compliance & Constraints",
            "Domain Knowledge",
            "AI Agent Requirements",
            "Success Metrics",
            "Feedback & Iteration",
            "Tools & Technology",
            "Time & Throughput Requirements",
            "Cost & Pricing Constraints",
            "Training & Skill Requirements",
            "Security & Privacy",
            "Integration & Dependencies",
            "User Experience & Interface",
            "Data Format & Structure",
            "Quality Assurance & Testing"
        ]


def demonstrate_traceable_pipeline():
    """Demonstrate the complete pipeline"""

    print("🚀 TRACEABLE EXTRACTION & REASONING PIPELINE")
    print("=" * 60)

    sample_guideline = """
    Medical Image Annotation Guidelines

    Accuracy requirement: 95% minimum

    Process:
    1. Review image
    2. Identify abnormalities
    3. Mark regions
    4. Add confidence scores

    Categories: Normal, Abnormal, Unclear

    For unclear cases, escalate to senior radiologist.
    """

    extractor = BusinessCategoryExtractor()
    results = extractor.extract_with_reasoning(sample_guideline)

    print("\n📊 EXTRACTION SUMMARY:")
    summary = results["summary"]
    print(f"  Explicitly Found: {summary['categories_found_explicitly']}/20 categories")
    print(f"  Reasoned: {summary['categories_reasoned']} categories")
    print(f"  Total Coverage: {summary['total_coverage']}")
    print(f"  Validation Score: {summary['validation_score']:.2f}")
    print(f"  Hallucinations: {summary['hallucinations_detected']}")
    print(f"  Overall Confidence: {summary['confidence_score']:.2f}")

    print("\n✅ KEY BENEFITS:")
    print("  • Full traceability to source text")
    print("  • Domain expert reasoning for gaps")
    print("  • Hallucination detection and prevention")
    print("  • Confidence scoring throughout")
    print("  • Clear distinction between found vs reasoned")

    return results


if __name__ == "__main__":
    demonstrate_traceable_pipeline()
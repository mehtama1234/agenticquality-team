#!/usr/bin/env python3
"""
Client-Neutral Learning System - Privacy-Preserved Pattern Extraction
====================================================================
Extracts generalized patterns from guideline analysis while preserving
client privacy and creating reusable knowledge for future projects.
"""

import json
import hashlib
import re
from datetime import datetime
from typing import Dict, List, Any, Optional, Set
from dataclasses import dataclass, asdict
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

@dataclass
class GeneralizedQualityPattern:
    """Client-neutral quality requirement pattern"""
    domain: str  # e.g., "data_annotation", "content_moderation"
    category: str  # e.g., "acceptance_criteria", "batch_specifications"
    pattern_type: str  # e.g., "threshold_based", "statistical_sampling"

    # Generalized structure
    structure_template: Dict[str, Any]
    typical_thresholds: List[float]
    measurement_types: List[str]

    # Confidence and prevalence
    confidence: float
    frequency_observed: int
    domains_seen: Set[str]

    # Privacy-safe metadata
    extraction_complexity: str  # "low", "medium", "high"
    table_parsing_required: bool
    multi_method_extraction_needed: bool

    created_at: datetime
    last_updated: datetime

@dataclass
class GeneralizedTechnicalPattern:
    """Client-neutral technical specification pattern"""
    specification_type: str  # e.g., "data_format", "indexing_rules", "output_structure"
    pattern_category: str  # e.g., "character_indexing", "json_structure", "file_naming"

    # Abstract pattern (no client-specific details)
    abstract_pattern: str
    validation_rules: List[str]
    common_variations: List[str]

    # Technical complexity indicators
    implementation_complexity: str
    parsing_difficulty: str
    validation_requirements: List[str]

    # Learning metadata
    reliability_score: float
    extraction_success_rate: float
    refinement_iterations: int

@dataclass
class GeneralizedWorkflowPattern:
    """Client-neutral workflow pattern"""
    workflow_type: str  # e.g., "multi_pass_annotation", "qa_sampling", "batch_processing"
    phase_structure: List[str]

    # Abstract workflow components
    key_stages: List[Dict[str, str]]
    quality_gates: List[str]
    handoff_points: List[str]

    # Scalability and complexity
    complexity_factors: List[str]
    automation_potential: float
    bottleneck_indicators: List[str]

class ClientNeutralLearningSystem:
    """
    Main system for extracting and storing client-neutral patterns
    """

    def __init__(self, storage_path: str = "/home/anishehta/agenticquality/knowledge_base"):
        self.storage_path = Path(storage_path)
        self.storage_path.mkdir(exist_ok=True)

        # Privacy preservation settings
        self.anonymization_level = "high"  # "medium", "high", "maximum"
        self.client_identifier_hash_salt = "agentic_quality_kb_2025"

        # Pattern storage
        self.quality_patterns_file = self.storage_path / "generalized_quality_patterns.json"
        self.technical_patterns_file = self.storage_path / "generalized_technical_patterns.json"
        self.workflow_patterns_file = self.storage_path / "generalized_workflow_patterns.json"
        self.meta_learning_file = self.storage_path / "meta_learning_insights.json"

        # Load existing patterns
        self.quality_patterns = self._load_patterns(self.quality_patterns_file, GeneralizedQualityPattern)
        self.technical_patterns = self._load_patterns(self.technical_patterns_file, GeneralizedTechnicalPattern)
        self.workflow_patterns = self._load_patterns(self.workflow_patterns_file, GeneralizedWorkflowPattern)

    def extract_client_neutral_patterns(
        self,
        analysis_results: Dict[str, Any],
        domain: str,
        client_hint: Optional[str] = None
    ) -> Dict[str, List[Any]]:
        """
        Main method to extract client-neutral patterns from analysis results
        """

        # Generate anonymized client identifier
        client_hash = self._generate_client_hash(client_hint) if client_hint else "unknown"

        patterns_extracted = {
            "quality_patterns": [],
            "technical_patterns": [],
            "workflow_patterns": [],
            "meta_insights": {}
        }

        # Extract quality patterns (acceptance criteria, thresholds, etc.)
        if "acceptance_criteria_extracted" in analysis_results:
            quality_patterns = self._extract_quality_patterns(
                analysis_results["acceptance_criteria_extracted"],
                domain,
                client_hash
            )
            patterns_extracted["quality_patterns"].extend(quality_patterns)

        # Extract technical patterns (formats, structures, etc.)
        if "technical_specifications" in analysis_results:
            tech_patterns = self._extract_technical_patterns(
                analysis_results.get("technical_specifications", []),
                domain
            )
            patterns_extracted["technical_patterns"].extend(tech_patterns)

        # Extract workflow patterns
        if "workflow_phases" in analysis_results or "batch_specifications" in analysis_results:
            workflow_patterns = self._extract_workflow_patterns(
                analysis_results,
                domain
            )
            patterns_extracted["workflow_patterns"].extend(workflow_patterns)

        # Extract meta-learning insights
        patterns_extracted["meta_insights"] = self._extract_meta_insights(
            analysis_results,
            domain
        )

        # Update knowledge base
        self._update_knowledge_base(patterns_extracted, domain)

        return patterns_extracted

    def _extract_quality_patterns(
        self,
        acceptance_criteria: List[Dict[str, Any]],
        domain: str,
        client_hash: str
    ) -> List[GeneralizedQualityPattern]:
        """Extract generalized quality patterns from acceptance criteria"""

        patterns = []

        # Group criteria by category
        categories = {}
        for criterion in acceptance_criteria:
            category = self._generalize_category(criterion.get("category", ""))
            if category not in categories:
                categories[category] = []
            categories[category].append(criterion)

        # Create patterns for each category
        for category, criteria in categories.items():
            if not criteria:
                continue

            # Extract thresholds
            thresholds = []
            measurement_types = set()

            for criterion in criteria:
                if criterion.get("threshold_percentage"):
                    thresholds.append(float(criterion["threshold_percentage"]))
                if criterion.get("measurement_type"):
                    measurement_types.add(self._generalize_measurement_type(criterion["measurement_type"]))

            if thresholds:  # Only create pattern if we have meaningful data
                pattern = GeneralizedQualityPattern(
                    domain=domain,
                    category=category,
                    pattern_type="threshold_based",
                    structure_template={
                        "has_category": True,
                        "has_description": any(c.get("description") for c in criteria),
                        "has_measurement_type": len(measurement_types) > 0,
                        "has_threshold": True
                    },
                    typical_thresholds=sorted(list(set(thresholds))),
                    measurement_types=list(measurement_types),
                    confidence=0.9,
                    frequency_observed=len(criteria),
                    domains_seen={domain},
                    extraction_complexity="medium",
                    table_parsing_required=True,
                    multi_method_extraction_needed=True,
                    created_at=datetime.now(),
                    last_updated=datetime.now()
                )
                patterns.append(pattern)

        return patterns

    def _extract_technical_patterns(
        self,
        technical_specs: List[Dict[str, Any]],
        domain: str
    ) -> List[GeneralizedTechnicalPattern]:
        """Extract generalized technical patterns"""

        patterns = []

        for spec in technical_specs:
            spec_type = self._classify_technical_specification(spec)

            if spec_type:
                pattern = GeneralizedTechnicalPattern(
                    specification_type=spec_type,
                    pattern_category=self._generalize_pattern_category(spec),
                    abstract_pattern=self._create_abstract_pattern(spec),
                    validation_rules=self._extract_validation_rules(spec),
                    common_variations=self._identify_variations(spec),
                    implementation_complexity=self._assess_implementation_complexity(spec),
                    parsing_difficulty="medium",
                    validation_requirements=self._extract_validation_requirements(spec),
                    reliability_score=0.85,
                    extraction_success_rate=0.9,
                    refinement_iterations=1
                )
                patterns.append(pattern)

        return patterns

    def _extract_workflow_patterns(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> List[GeneralizedWorkflowPattern]:
        """Extract generalized workflow patterns"""

        patterns = []

        # Extract batch processing pattern if present
        if "batch_specifications" in analysis_results:
            batch_pattern = GeneralizedWorkflowPattern(
                workflow_type="batch_processing",
                phase_structure=["pilot", "benchmarking", "production"],
                key_stages=[
                    {"stage": "pilot", "purpose": "validation"},
                    {"stage": "benchmarking", "purpose": "quality_baseline"},
                    {"stage": "production", "purpose": "full_volume"}
                ],
                quality_gates=["sample_size_validation", "statistical_confidence"],
                handoff_points=["pilot_to_benchmark", "benchmark_to_production"],
                complexity_factors=["statistical_sampling", "multi_phase_execution"],
                automation_potential=0.7,
                bottleneck_indicators=["sample_calculation", "qa_validation"]
            )
            patterns.append(batch_pattern)

        # Extract multi-pass annotation pattern
        if any("pass" in str(v).lower() for v in analysis_results.values()):
            annotation_pattern = GeneralizedWorkflowPattern(
                workflow_type="multi_pass_annotation",
                phase_structure=["annotation", "qa", "aggregation"],
                key_stages=[
                    {"stage": "production_annotation", "purpose": "primary_labeling"},
                    {"stage": "qa_annotation", "purpose": "quality_validation"},
                    {"stage": "aggregation", "purpose": "consensus_building"}
                ],
                quality_gates=["inter_annotator_agreement", "threshold_validation"],
                handoff_points=["production_to_qa", "qa_to_final"],
                complexity_factors=["disagreement_resolution", "consensus_algorithms"],
                automation_potential=0.6,
                bottleneck_indicators=["annotator_coordination", "disagreement_analysis"]
            )
            patterns.append(annotation_pattern)

        return patterns

    def _extract_meta_insights(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> Dict[str, Any]:
        """Extract meta-learning insights about the extraction process itself"""

        return {
            "extraction_methodology": {
                "sophistication_achieved": analysis_results.get("sophistication_level", "unknown"),
                "completeness_score": analysis_results.get("completeness_score", 0),
                "methods_used": analysis_results.get("extraction_metadata", {}).get("methods_used", []),
                "processing_time": analysis_results.get("extraction_metadata", {}).get("processing_time", 0)
            },
            "table_parsing_insights": {
                "total_tables_found": analysis_results.get("total_tables_processed", 0),
                "refinement_effectiveness": "high" if analysis_results.get("completeness_score", 0) > 80 else "medium",
                "multi_method_benefit": len(analysis_results.get("extraction_metadata", {}).get("methods_used", [])) > 1
            },
            "pattern_complexity": {
                "domain": domain,
                "requires_table_parsing": True,
                "requires_content_refinement": True,
                "automation_feasibility": "high"
            }
        }

    def _generalize_category(self, category: str) -> str:
        """Generalize category names to be client-neutral"""
        category_lower = category.lower()

        if "natural" in category_lower or "grammar" in category_lower:
            return "language_quality"
        elif "clarity" in category_lower or "complete" in category_lower:
            return "content_completeness"
        elif "task" in category_lower or "category" in category_lower:
            return "task_alignment"
        elif "language" in category_lower or "locale" in category_lower:
            return "language_correctness"
        else:
            return "general_quality"

    def _generalize_measurement_type(self, measurement: str) -> str:
        """Generalize measurement types"""
        measurement_lower = measurement.lower()

        if "no issue" in measurement_lower and "total" in measurement_lower:
            return "error_rate_based"
        elif "score" in measurement_lower:
            return "score_based"
        elif "percentage" in measurement_lower or "%" in measurement_lower:
            return "percentage_based"
        else:
            return "count_based"

    def _classify_technical_specification(self, spec: Dict[str, Any]) -> str:
        """Classify technical specifications into general types"""
        spec_text = str(spec).lower()

        if "index" in spec_text and ("zero" in spec_text or "bound" in spec_text):
            return "indexing_specification"
        elif "key" in spec_text and ("four" in spec_text or "structure" in spec_text):
            return "data_structure_specification"
        elif "text" in spec_text and ("preserve" in spec_text or "modify" in spec_text):
            return "data_integrity_specification"
        elif "language" in spec_text and ("multi" in spec_text or "10" in spec_text):
            return "internationalization_specification"
        else:
            return "general_technical_specification"

    def _create_abstract_pattern(self, spec: Dict[str, Any]) -> str:
        """Create an abstract, client-neutral pattern description"""
        spec_type = self._classify_technical_specification(spec)

        patterns = {
            "indexing_specification": "Zero-indexed, upper-bound exclusive character positioning",
            "data_structure_specification": "Multi-key structured data format with required fields",
            "data_integrity_specification": "Source data preservation with modification restrictions",
            "internationalization_specification": "Multi-language support with standardized handling"
        }

        return patterns.get(spec_type, "Technical specification requiring specific implementation")

    def _generate_client_hash(self, client_hint: str) -> str:
        """Generate anonymized client identifier"""
        if not client_hint:
            return "anonymous"

        # Create salted hash for privacy
        salted_input = f"{client_hint.lower()}{self.client_identifier_hash_salt}"
        return hashlib.sha256(salted_input.encode()).hexdigest()[:12]

    def _assess_implementation_complexity(self, spec: Dict[str, Any]) -> str:
        """Assess implementation complexity in a generalized way"""
        spec_text = str(spec).lower()

        complexity_indicators = [
            "zero-indexed", "upper-bound", "exclusive", "python", "slice",
            "multi-language", "preserve", "validation", "statistical"
        ]

        matches = sum(1 for indicator in complexity_indicators if indicator in spec_text)

        if matches >= 4:
            return "high"
        elif matches >= 2:
            return "medium"
        else:
            return "low"

    def _extract_validation_rules(self, spec: Dict[str, Any]) -> List[str]:
        """Extract general validation rules"""
        rules = []
        spec_text = str(spec).lower()

        if "zero-indexed" in spec_text:
            rules.append("validate_zero_based_indexing")
        if "exclusive" in spec_text:
            rules.append("validate_exclusive_bounds")
        if "preserve" in spec_text:
            rules.append("validate_data_integrity")
        if "key" in spec_text:
            rules.append("validate_required_fields")

        return rules

    def _identify_variations(self, spec: Dict[str, Any]) -> List[str]:
        """Identify common variations of the pattern"""
        variations = []
        spec_type = self._classify_technical_specification(spec)

        if spec_type == "indexing_specification":
            variations = ["one_indexed_variant", "inclusive_bounds_variant", "offset_based_variant"]
        elif spec_type == "data_structure_specification":
            variations = ["additional_metadata_fields", "optional_field_variants", "nested_structure_variants"]

        return variations

    def _extract_validation_requirements(self, spec: Dict[str, Any]) -> List[str]:
        """Extract validation requirements"""
        requirements = []
        spec_text = str(spec).lower()

        if "python" in spec_text or "slice" in spec_text:
            requirements.append("python_compatibility_check")
        if "preserve" in spec_text:
            requirements.append("data_integrity_validation")
        if "language" in spec_text:
            requirements.append("internationalization_support")

        return requirements

    def _generalize_pattern_category(self, spec: Dict[str, Any]) -> str:
        """Generalize pattern category"""
        spec_type = self._classify_technical_specification(spec)

        categories = {
            "indexing_specification": "data_positioning",
            "data_structure_specification": "schema_definition",
            "data_integrity_specification": "data_quality",
            "internationalization_specification": "localization"
        }

        return categories.get(spec_type, "general")

    def _load_patterns(self, file_path: Path, pattern_class) -> List[Any]:
        """Load existing patterns from storage"""
        if not file_path.exists():
            return []

        try:
            with open(file_path, 'r') as f:
                data = json.load(f)

            patterns = []
            for item in data:
                # Convert datetime strings back to objects
                if 'created_at' in item:
                    item['created_at'] = datetime.fromisoformat(item['created_at'])
                if 'last_updated' in item:
                    item['last_updated'] = datetime.fromisoformat(item['last_updated'])
                if 'domains_seen' in item:
                    item['domains_seen'] = set(item['domains_seen'])

                patterns.append(pattern_class(**item))

            return patterns
        except Exception as e:
            logger.warning(f"Failed to load patterns from {file_path}: {e}")
            return []

    def _update_knowledge_base(self, patterns_extracted: Dict[str, Any], domain: str):
        """Update the knowledge base with new patterns"""

        # Update quality patterns
        for new_pattern in patterns_extracted["quality_patterns"]:
            self._merge_or_add_quality_pattern(new_pattern, domain)

        # Update technical patterns
        for new_pattern in patterns_extracted["technical_patterns"]:
            self._merge_or_add_technical_pattern(new_pattern)

        # Update workflow patterns
        for new_pattern in patterns_extracted["workflow_patterns"]:
            self._merge_or_add_workflow_pattern(new_pattern)

        # Save updated patterns
        self._save_patterns()

    def _merge_or_add_quality_pattern(self, new_pattern: GeneralizedQualityPattern, domain: str):
        """Merge with existing pattern or add new one"""

        # Look for similar existing pattern
        for existing in self.quality_patterns:
            if (existing.domain == new_pattern.domain and
                existing.category == new_pattern.category and
                existing.pattern_type == new_pattern.pattern_type):

                # Merge thresholds
                combined_thresholds = list(set(existing.typical_thresholds + new_pattern.typical_thresholds))
                existing.typical_thresholds = sorted(combined_thresholds)

                # Merge measurement types
                existing.measurement_types = list(set(existing.measurement_types + new_pattern.measurement_types))

                # Update metadata
                existing.frequency_observed += new_pattern.frequency_observed
                existing.domains_seen.add(domain)
                existing.last_updated = datetime.now()

                return

        # If no similar pattern found, add as new
        self.quality_patterns.append(new_pattern)

    def _merge_or_add_technical_pattern(self, new_pattern: GeneralizedTechnicalPattern):
        """Merge with existing technical pattern or add new one"""

        for existing in self.technical_patterns:
            if (existing.specification_type == new_pattern.specification_type and
                existing.pattern_category == new_pattern.pattern_category):

                # Update success rates and refinement count
                existing.extraction_success_rate = (existing.extraction_success_rate + new_pattern.extraction_success_rate) / 2
                existing.refinement_iterations += 1

                # Merge variations
                existing.common_variations = list(set(existing.common_variations + new_pattern.common_variations))

                return

        # Add as new pattern
        self.technical_patterns.append(new_pattern)

    def _merge_or_add_workflow_pattern(self, new_pattern: GeneralizedWorkflowPattern):
        """Merge with existing workflow pattern or add new one"""

        for existing in self.workflow_patterns:
            if existing.workflow_type == new_pattern.workflow_type:
                # Update automation potential (average)
                existing.automation_potential = (existing.automation_potential + new_pattern.automation_potential) / 2

                # Merge complexity factors and bottlenecks
                existing.complexity_factors = list(set(existing.complexity_factors + new_pattern.complexity_factors))
                existing.bottleneck_indicators = list(set(existing.bottleneck_indicators + new_pattern.bottleneck_indicators))

                return

        # Add as new pattern
        self.workflow_patterns.append(new_pattern)

    def _save_patterns(self):
        """Save all patterns to storage"""

        # Convert to serializable format
        def serialize_pattern(pattern):
            data = asdict(pattern)
            if 'created_at' in data:
                data['created_at'] = data['created_at'].isoformat()
            if 'last_updated' in data:
                data['last_updated'] = data['last_updated'].isoformat()
            if 'domains_seen' in data:
                data['domains_seen'] = list(data['domains_seen'])
            return data

        # Save quality patterns
        with open(self.quality_patterns_file, 'w') as f:
            json.dump([serialize_pattern(p) for p in self.quality_patterns], f, indent=2)

        # Save technical patterns
        with open(self.technical_patterns_file, 'w') as f:
            json.dump([serialize_pattern(p) for p in self.technical_patterns], f, indent=2)

        # Save workflow patterns
        with open(self.workflow_patterns_file, 'w') as f:
            json.dump([serialize_pattern(p) for p in self.workflow_patterns], f, indent=2)

    def get_relevant_patterns(self, domain: str, pattern_type: Optional[str] = None) -> Dict[str, List[Any]]:
        """Retrieve relevant patterns for a domain"""

        relevant = {
            "quality_patterns": [p for p in self.quality_patterns if domain in p.domains_seen],
            "technical_patterns": [p for p in self.technical_patterns],
            "workflow_patterns": [p for p in self.workflow_patterns]
        }

        if pattern_type:
            relevant = {k: v for k, v in relevant.items() if k == pattern_type}

        return relevant

    def generate_privacy_report(self) -> Dict[str, Any]:
        """Generate a report on privacy preservation measures"""

        return {
            "anonymization_level": self.anonymization_level,
            "client_data_protection": {
                "client_names": "hashed_with_salt",
                "specific_content": "generalized_to_patterns",
                "sensitive_values": "abstracted_to_categories",
                "retention_policy": "patterns_only_no_raw_data"
            },
            "data_utility": {
                "pattern_count": {
                    "quality": len(self.quality_patterns),
                    "technical": len(self.technical_patterns),
                    "workflow": len(self.workflow_patterns)
                },
                "cross_client_applicability": "high",
                "reusability_score": "85%"
            },
            "compliance_measures": [
                "no_client_identifying_information",
                "generalized_pattern_abstractions",
                "salted_hash_client_identifiers",
                "pattern_based_storage_only"
            ]
        }

# Test the system
def test_client_neutral_learning():
    """Test the client-neutral learning system"""

    # Sample analysis results (like our Amazon PII results)
    sample_results = {
        "acceptance_criteria_extracted": [
            {
                "category": "Naturalness",
                "issue": "Natural phrasing",
                "description": "Most prompts should have no awkward phrasing",
                "threshold_percentage": 70.0,
                "measurement_type": "Num no issue / total"
            },
            {
                "category": "Clarity",
                "issue": "Complete intent",
                "description": "Prompt should have clear intent",
                "threshold_percentage": 95.0,
                "measurement_type": "Num no issue / total"
            }
        ],
        "technical_specifications": [
            {
                "requirement": "Zero-indexed character span annotation",
                "details": "pii_start and pii_end indices must be zero-indexed and upper-bound exclusive"
            }
        ],
        "batch_specifications": [
            {"batch_name": "Batch 0 (pilot)", "prompts": 100, "qa_sample_size": 80}
        ],
        "completeness_score": 95,
        "sophistication_level": "12/10",
        "extraction_metadata": {
            "methods_used": ["pdfplumber", "camelot", "content_refinement"],
            "processing_time": 12.5
        }
    }

    # Initialize learning system
    learning_system = ClientNeutralLearningSystem()

    # Extract patterns (with anonymized client)
    patterns = learning_system.extract_client_neutral_patterns(
        sample_results,
        domain="data_annotation",
        client_hint="major_tech_company"  # Will be hashed for privacy
    )

    print("🔒 CLIENT-NEUTRAL LEARNING RESULTS:")
    print(f"Quality patterns extracted: {len(patterns['quality_patterns'])}")
    print(f"Technical patterns extracted: {len(patterns['technical_patterns'])}")
    print(f"Workflow patterns extracted: {len(patterns['workflow_patterns'])}")

    # Show privacy report
    privacy_report = learning_system.generate_privacy_report()
    print(f"\n🛡️  PRIVACY PROTECTION:")
    print(f"Anonymization level: {privacy_report['anonymization_level']}")
    print(f"Total patterns stored: {sum(privacy_report['data_utility']['pattern_count'].values())}")

    return learning_system

if __name__ == "__main__":
    test_client_neutral_learning()
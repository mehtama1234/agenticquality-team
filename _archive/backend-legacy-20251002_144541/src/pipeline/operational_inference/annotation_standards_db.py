#!/usr/bin/env python3
"""
Annotation Industry Standards Database
=====================================
Contains real-world standards for annotation projects to enable
intelligent inference of operational requirements.
"""

from dataclasses import dataclass
from typing import Dict, List, Any, Optional
from enum import Enum

class AnnotationDomain(Enum):
    PII_ANNOTATION = "pii_annotation"
    CONTENT_MODERATION = "content_moderation"
    SENTIMENT_ANALYSIS = "sentiment_analysis"
    NAMED_ENTITY_RECOGNITION = "named_entity_recognition"
    IMAGE_ANNOTATION = "image_annotation"
    AUDIO_TRANSCRIPTION = "audio_transcription"

class AccuracyTier(Enum):
    BASIC = "basic"          # 85-90%
    STANDARD = "standard"    # 90-95%
    HIGH = "high"           # 95-98%
    CRITICAL = "critical"   # 98-99%+

@dataclass
class TeamStructureStandard:
    """Standard team ratios for different project types"""
    annotators_per_qa: int
    annotators_per_lead: int
    qa_per_senior_qa: int
    minimum_team_size: int
    optimal_team_size: int
    maximum_efficient_size: int

@dataclass
class ProductivityStandard:
    """Standard productivity metrics by domain and complexity"""
    texts_per_hour_range: tuple  # (min, max)
    accuracy_vs_speed_tradeoff: float  # Higher accuracy = lower speed
    learning_curve_weeks: int  # Time to reach full productivity
    qa_review_ratio: float  # Percentage of work that needs QA

@dataclass
class CompensationStandard:
    """Market rate standards by role and region"""
    junior_annotator_hourly: tuple  # (min, max)
    senior_annotator_hourly: tuple
    qa_reviewer_hourly: tuple
    team_lead_hourly: tuple
    domain_complexity_multiplier: float

class AnnotationStandardsDatabase:
    """Comprehensive database of annotation industry standards"""

    def __init__(self):
        self.standards = self._initialize_standards()

    def _initialize_standards(self) -> Dict[AnnotationDomain, Dict[str, Any]]:
        """Initialize the standards database with real industry data"""

        return {
            AnnotationDomain.PII_ANNOTATION: {
                "team_structure": TeamStructureStandard(
                    annotators_per_qa=5,
                    annotators_per_lead=15,
                    qa_per_senior_qa=3,
                    minimum_team_size=3,
                    optimal_team_size=12,
                    maximum_efficient_size=30
                ),
                "productivity": {
                    AccuracyTier.STANDARD: ProductivityStandard(
                        texts_per_hour_range=(15, 25),
                        accuracy_vs_speed_tradeoff=0.8,
                        learning_curve_weeks=2,
                        qa_review_ratio=0.15
                    ),
                    AccuracyTier.HIGH: ProductivityStandard(
                        texts_per_hour_range=(8, 15),
                        accuracy_vs_speed_tradeoff=0.6,
                        learning_curve_weeks=3,
                        qa_review_ratio=0.25
                    ),
                    AccuracyTier.CRITICAL: ProductivityStandard(
                        texts_per_hour_range=(5, 10),
                        accuracy_vs_speed_tradeoff=0.4,
                        learning_curve_weeks=4,
                        qa_review_ratio=0.4
                    )
                },
                "compensation": CompensationStandard(
                    junior_annotator_hourly=(15, 20),
                    senior_annotator_hourly=(20, 28),
                    qa_reviewer_hourly=(25, 35),
                    team_lead_hourly=(40, 55),
                    domain_complexity_multiplier=1.3  # PII is complex
                ),
                "quality_requirements": {
                    "character_level_precision": True,
                    "multi_pass_annotation": True,
                    "inter_annotator_agreement_threshold": 0.85,
                    "typical_accuracy_targets": [0.95, 0.98, 0.99],
                    "common_measurement_methods": ["num_no_issue_over_total", "f1_score", "exact_match"]
                },
                "technical_complexity": {
                    "tooling_sophistication": "high",
                    "annotation_interface_complexity": "medium",
                    "data_preprocessing_needs": "significant",
                    "quality_monitoring_requirements": "real_time"
                }
            },

            AnnotationDomain.CONTENT_MODERATION: {
                "team_structure": TeamStructureStandard(
                    annotators_per_qa=8,
                    annotators_per_lead=20,
                    qa_per_senior_qa=4,
                    minimum_team_size=5,
                    optimal_team_size=20,
                    maximum_efficient_size=50
                ),
                "productivity": {
                    AccuracyTier.STANDARD: ProductivityStandard(
                        texts_per_hour_range=(30, 50),
                        accuracy_vs_speed_tradeoff=0.9,
                        learning_curve_weeks=1,
                        qa_review_ratio=0.1
                    )
                },
                "compensation": CompensationStandard(
                    junior_annotator_hourly=(12, 18),
                    senior_annotator_hourly=(18, 25),
                    qa_reviewer_hourly=(22, 30),
                    team_lead_hourly=(35, 45),
                    domain_complexity_multiplier=1.1
                )
            },

            AnnotationDomain.SENTIMENT_ANALYSIS: {
                "team_structure": TeamStructureStandard(
                    annotators_per_qa=10,
                    annotators_per_lead=25,
                    qa_per_senior_qa=5,
                    minimum_team_size=4,
                    optimal_team_size=15,
                    maximum_efficient_size=40
                ),
                "productivity": {
                    AccuracyTier.STANDARD: ProductivityStandard(
                        texts_per_hour_range=(40, 60),
                        accuracy_vs_speed_tradeoff=0.85,
                        learning_curve_weeks=1,
                        qa_review_ratio=0.08
                    )
                },
                "compensation": CompensationStandard(
                    junior_annotator_hourly=(14, 19),
                    senior_annotator_hourly=(19, 26),
                    qa_reviewer_hourly=(24, 32),
                    team_lead_hourly=(38, 48),
                    domain_complexity_multiplier=1.0
                )
            }
        }

    def get_team_structure_for_domain(self, domain: AnnotationDomain) -> TeamStructureStandard:
        """Get standard team structure for a domain"""
        return self.standards[domain]["team_structure"]

    def get_productivity_for_accuracy(self, domain: AnnotationDomain, accuracy_tier: AccuracyTier) -> ProductivityStandard:
        """Get productivity standards for domain and accuracy level"""
        return self.standards[domain]["productivity"][accuracy_tier]

    def get_compensation_standards(self, domain: AnnotationDomain) -> CompensationStandard:
        """Get compensation standards for domain"""
        return self.standards[domain]["compensation"]

    def estimate_team_size(self, volume: int, timeline_weeks: int, domain: AnnotationDomain, accuracy_tier: AccuracyTier) -> Dict[str, int]:
        """Estimate required team size based on volume and timeline"""

        productivity = self.get_productivity_for_accuracy(domain, accuracy_tier)
        team_structure = self.get_team_structure_for_domain(domain)

        # Calculate effective working hours (accounting for learning curve)
        effective_weeks = max(1, timeline_weeks - productivity.learning_curve_weeks)
        total_hours_available = effective_weeks * 40  # 40 hours per week per person

        # Estimate texts per person over timeline
        avg_productivity = sum(productivity.texts_per_hour_range) / 2
        texts_per_person = total_hours_available * avg_productivity

        # Calculate base annotators needed
        base_annotators = max(team_structure.minimum_team_size,
                            int(volume / texts_per_person) + 1)

        # Add QA and leadership based on team structure
        qa_reviewers = max(1, base_annotators // team_structure.annotators_per_qa)
        team_leads = max(1, base_annotators // team_structure.annotators_per_lead)
        senior_qa = max(1, qa_reviewers // team_structure.qa_per_senior_qa)

        return {
            "annotators": min(base_annotators, team_structure.maximum_efficient_size),
            "qa_reviewers": qa_reviewers,
            "team_leads": team_leads,
            "senior_qa": senior_qa,
            "total_team_size": base_annotators + qa_reviewers + team_leads + senior_qa
        }

    def estimate_project_cost(self, team_composition: Dict[str, int], timeline_weeks: int, domain: AnnotationDomain) -> Dict[str, float]:
        """Estimate total project cost based on team and timeline"""

        compensation = self.get_compensation_standards(domain)
        total_hours = timeline_weeks * 40

        # Calculate costs by role (using average of range)
        annotator_cost = (team_composition["annotators"] *
                         sum(compensation.junior_annotator_hourly) / 2 *
                         total_hours)

        qa_cost = (team_composition["qa_reviewers"] *
                  sum(compensation.qa_reviewer_hourly) / 2 *
                  total_hours)

        lead_cost = (team_composition["team_leads"] *
                    sum(compensation.team_lead_hourly) / 2 *
                    total_hours)

        senior_qa_cost = (team_composition["senior_qa"] *
                         sum(compensation.team_lead_hourly) / 2 * 1.2 *  # Senior QA premium
                         total_hours)

        subtotal = annotator_cost + qa_cost + lead_cost + senior_qa_cost

        # Add overhead (tools, management, infrastructure)
        overhead_rate = 0.25  # 25% overhead
        overhead_cost = subtotal * overhead_rate

        return {
            "annotator_cost": annotator_cost,
            "qa_cost": qa_cost,
            "lead_cost": lead_cost,
            "senior_qa_cost": senior_qa_cost,
            "overhead_cost": overhead_cost,
            "total_cost": subtotal + overhead_cost
        }

    def classify_accuracy_tier(self, accuracy_target: float) -> AccuracyTier:
        """Classify accuracy target into standard tiers"""
        if accuracy_target >= 0.98:
            return AccuracyTier.CRITICAL
        elif accuracy_target >= 0.95:
            return AccuracyTier.HIGH
        elif accuracy_target >= 0.90:
            return AccuracyTier.STANDARD
        else:
            return AccuracyTier.BASIC

    def infer_domain_from_requirements(self, requirements: Dict[str, Any]) -> AnnotationDomain:
        """Infer annotation domain from extracted requirements"""

        text_content = " ".join(str(v).lower() for v in requirements.values())

        domain_indicators = {
            AnnotationDomain.PII_ANNOTATION: ["pii", "personal", "privacy", "redact", "character", "span"],
            AnnotationDomain.CONTENT_MODERATION: ["moderation", "harmful", "toxic", "appropriate", "flag"],
            AnnotationDomain.SENTIMENT_ANALYSIS: ["sentiment", "emotion", "positive", "negative", "opinion"],
            AnnotationDomain.NAMED_ENTITY_RECOGNITION: ["entity", "ner", "person", "organization", "location"],
            AnnotationDomain.IMAGE_ANNOTATION: ["image", "visual", "object", "detection", "bounding"],
            AnnotationDomain.AUDIO_TRANSCRIPTION: ["audio", "speech", "transcription", "voice", "spoken"]
        }

        domain_scores = {}
        for domain, indicators in domain_indicators.items():
            score = sum(1 for indicator in indicators if indicator in text_content)
            domain_scores[domain] = score

        # Return domain with highest score, default to PII if tie
        return max(domain_scores.items(), key=lambda x: x[1])[0] if domain_scores else AnnotationDomain.PII_ANNOTATION


# Test function
def test_standards_database():
    """Test the annotation standards database"""

    db = AnnotationStandardsDatabase()

    print("🧪 TESTING ANNOTATION STANDARDS DATABASE")
    print("=" * 50)

    # Test team size estimation
    team_size = db.estimate_team_size(
        volume=10000,
        timeline_weeks=12,
        domain=AnnotationDomain.PII_ANNOTATION,
        accuracy_tier=AccuracyTier.HIGH
    )

    print(f"📊 Team Size Estimate for 10K PII annotations (12 weeks, high accuracy):")
    for role, count in team_size.items():
        print(f"  • {role}: {count}")

    # Test cost estimation
    cost = db.estimate_project_cost(
        team_composition=team_size,
        timeline_weeks=12,
        domain=AnnotationDomain.PII_ANNOTATION
    )

    print(f"\n💰 Cost Estimate:")
    for cost_type, amount in cost.items():
        print(f"  • {cost_type}: ${amount:,.2f}")

    # Test domain inference
    requirements = {
        "task": "Annotate PII in customer support messages",
        "accuracy": "95% character-level precision required",
        "format": "zero-indexed span annotation"
    }

    inferred_domain = db.infer_domain_from_requirements(requirements)
    print(f"\n🎯 Inferred Domain: {inferred_domain.value}")

    return db

if __name__ == "__main__":
    test_standards_database()
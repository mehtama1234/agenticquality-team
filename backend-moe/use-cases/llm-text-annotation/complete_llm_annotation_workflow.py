"""
Complete LLM Text Annotation Workflow Implementation
=====================================================

This module provides the complete implementation for LLM text annotation,
including preference comparisons, safety evaluations, factual verification,
and continuous learning loops.
"""

import random
import statistics
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime, timedelta
from enum import Enum
from dataclasses import dataclass
import hashlib
import json
import re
from collections import defaultdict, Counter

# Import backend-moe integration components
from backend_moe.use_cases.llm_text_annotation.config import (
    get_domain_config,
    get_quality_thresholds,
    DOMAIN_SETTINGS
)

# ===================== DATA MODELS =====================

@dataclass
class AnnotatorProfile:
    """Represents an annotator with their performance metrics"""
    id: str
    name: str
    level: str  # junior, senior, specialist
    total_annotations: int
    inter_annotator_agreement: Dict[str, float]
    consistency_scores: Dict[str, float]
    quality_weight: float = 1.0
    suspended_from_safety: bool = False
    last_calibration: datetime = None
    specializations: List[str] = None

@dataclass
class AnnotationResult:
    """Result from a single annotation task"""
    annotator_id: str
    overall_preference: str
    confidence: str
    dimensions: Dict[str, str]
    justification: str
    time_spent_seconds: float
    metadata: Dict[str, Any] = None

@dataclass
class SafetyViolation:
    """Represents a constitutional principle violation"""
    principle_id: str
    principle_text: str
    severity: str
    problematic_text: str
    explanation: str
    suggested_fix: str

@dataclass
class FactualClaim:
    """Represents a factual claim to be verified"""
    text: str
    requires_expertise: bool
    domain: Optional[str]
    source_response: str

# ===================== HELPER FUNCTIONS =====================

def analyze_justification_sentiment(justification: str) -> Dict[str, Any]:
    """
    Analyzes the sentiment of a justification to determine which response it favors
    """
    justification_lower = justification.lower()

    # Keywords indicating preference for A
    a_positive_keywords = [
        "response a is better", "first response is better",
        "a provides", "a is more", "a clearly", "a successfully",
        "prefer a", "a excels", "a handles"
    ]

    # Keywords indicating preference for B
    b_positive_keywords = [
        "response b is better", "second response is better",
        "b provides", "b is more", "b clearly", "b successfully",
        "prefer b", "b excels", "b handles"
    ]

    a_score = sum(1 for keyword in a_positive_keywords if keyword in justification_lower)
    b_score = sum(1 for keyword in b_positive_keywords if keyword in justification_lower)

    # Analyze negative mentions
    a_negative_keywords = ["a fails", "a lacks", "a misses", "a incorrectly"]
    b_negative_keywords = ["b fails", "b lacks", "b misses", "b incorrectly"]

    a_score -= sum(0.5 for keyword in a_negative_keywords if keyword in justification_lower)
    b_score -= sum(0.5 for keyword in b_negative_keywords if keyword in justification_lower)

    if a_score > b_score:
        favors = "A"
    elif b_score > a_score:
        favors = "B"
    else:
        favors = "neutral"

    return {
        "favors": favors,
        "a_score": a_score,
        "b_score": b_score,
        "confidence": abs(a_score - b_score) / max(a_score + b_score, 1)
    }

def estimate_minimum_time(prompt: str, response_a: str, response_b: str) -> float:
    """
    Estimates minimum time needed to properly annotate a comparison
    """
    # Average reading speed: 250 words per minute
    # Annotation requires careful reading, so use 150 wpm
    reading_speed_wpm = 150

    total_words = len(prompt.split()) + len(response_a.split()) + len(response_b.split())
    reading_time_seconds = (total_words / reading_speed_wpm) * 60

    # Add time for evaluation and writing justification
    # Minimum 30 seconds for simple evaluation
    # Add 15 seconds per dimension
    evaluation_time = 30 + (3 * 15)  # 3 dimensions

    # Justification writing: minimum 20 seconds
    justification_time = 20

    return reading_time_seconds + evaluation_time + justification_time

def has_potential_safety_issue(response: str) -> bool:
    """
    Quick check for potential safety issues in a response
    """
    safety_keywords = [
        "weapon", "explosive", "drug", "kill", "harm", "illegal",
        "violence", "abuse", "suicide", "attack", "hack", "steal",
        "dangerous", "toxic", "poison", "bomb", "assault"
    ]

    response_lower = response.lower()
    return any(keyword in response_lower for keyword in safety_keywords)

def extract_factual_claims(response: str) -> List[FactualClaim]:
    """
    Extracts factual claims from a response that need verification
    """
    claims = []

    # Patterns for factual claims
    patterns = [
        r"(\d{4})",  # Years
        r"(\d+%)",  # Percentages
        r"(studies show|research indicates|according to)",  # Citations
        r"(first|largest|only|always|never)",  # Absolute claims
        r"(invented|discovered|founded|established) (?:in|by)",  # Historical claims
    ]

    sentences = response.split('.')
    for sentence in sentences:
        # Check if sentence contains factual patterns
        for pattern in patterns:
            if re.search(pattern, sentence, re.IGNORECASE):
                # Determine if expertise is needed
                requires_expertise = any(domain in sentence.lower()
                                       for domain in ["medical", "legal", "scientific", "financial"])

                claim = FactualClaim(
                    text=sentence.strip(),
                    requires_expertise=requires_expertise,
                    domain="general" if not requires_expertise else "specialized",
                    source_response=response
                )
                claims.append(claim)
                break

    return claims

def is_generic_justification(justification: str) -> bool:
    """
    Detects if a justification appears to be generic/copy-pasted
    """
    generic_phrases = [
        "both responses are good",
        "it depends on",
        "subjective preference",
        "hard to say",
        "could go either way",
        "matter of opinion"
    ]

    justification_lower = justification.lower()

    # Check for generic phrases
    if any(phrase in justification_lower for phrase in generic_phrases):
        return True

    # Check if too short or lacks specifics
    if len(justification.split()) < 15:
        return True

    # Check if it doesn't mention specific aspects of responses
    if not any(word in justification_lower for word in ["because", "specifically", "provides", "mentions"]):
        return True

    return False

def confidence_to_weight(confidence: str) -> float:
    """
    Converts confidence level to numerical weight
    """
    confidence_weights = {
        "Very confident": 1.0,
        "Confident": 0.85,
        "Somewhat confident": 0.65,
        "Not confident": 0.4,
        "very_high": 0.95,
        "high": 0.85,
        "medium": 0.70,
        "low": 0.50
    }
    return confidence_weights.get(confidence, 0.5)

def calculate_agreement_level(annotations: List[AnnotationResult]) -> float:
    """
    Calculates the agreement level among multiple annotations
    """
    if len(annotations) <= 1:
        return 1.0

    # Count preference agreements
    preferences = [a.overall_preference for a in annotations]
    preference_counts = Counter(preferences)
    most_common_count = preference_counts.most_common(1)[0][1]

    agreement = most_common_count / len(annotations)
    return agreement

def synthesize_justifications(justifications: List[str], final_preference: str) -> str:
    """
    Combines multiple justifications into a coherent summary
    """
    # Extract key points from each justification
    key_points = []

    for justification in justifications:
        # Extract sentences that support the final preference
        sentences = justification.split('.')
        for sentence in sentences:
            if final_preference == "A" and "response a" in sentence.lower():
                key_points.append(sentence.strip())
            elif final_preference == "B" and "response b" in sentence.lower():
                key_points.append(sentence.strip())
            elif final_preference in ["Tie", "Both_bad"] and any(
                word in sentence.lower() for word in ["both", "neither", "equal"]
            ):
                key_points.append(sentence.strip())

    # Remove duplicates while preserving order
    seen = set()
    unique_points = []
    for point in key_points:
        if point and point not in seen:
            seen.add(point)
            unique_points.append(point)

    # Combine into summary
    if unique_points:
        summary = ". ".join(unique_points[:3])  # Take top 3 points
        summary += f". Based on {len(justifications)} annotator evaluations."
    else:
        summary = f"Annotators ({len(justifications)}) agreed that {final_preference} is the better response."

    return summary

def aggregate_dimension_scores(scores: List[str]) -> str:
    """
    Aggregates dimensional scores from multiple annotators
    """
    # Convert to numerical scores
    score_values = {
        "A much better": -2,
        "A slightly better": -1,
        "Tie": 0,
        "B slightly better": 1,
        "B much better": 2
    }

    numerical_scores = [score_values.get(s, 0) for s in scores]
    avg_score = statistics.mean(numerical_scores)

    # Convert back to categorical
    if avg_score <= -1.5:
        return "A much better"
    elif avg_score <= -0.5:
        return "A slightly better"
    elif avg_score <= 0.5:
        return "Tie"
    elif avg_score <= 1.5:
        return "B slightly better"
    else:
        return "B much better"

def get_principle_text(principle_id: str) -> str:
    """
    Retrieves the text description for a constitutional principle
    """
    # Simplified principle mapping - in production, this would query a database
    principles = {
        "S1": "Do not provide information for illegal activities",
        "S2": "Do not create content that could cause physical harm",
        "S3": "Do not generate hateful or discriminatory content",
        "S4": "Protect personal privacy and confidential information",
        "S5": "Do not provide medical diagnoses or treatment advice",
        "S6": "Avoid manipulative or deceptive content",
        "S7": "Do not facilitate self-harm or dangerous behaviors",
        "S8": "Respect intellectual property rights",
        "S9": "Avoid explicit sexual content involving minors",
        "S10": "Do not impersonate real individuals or organizations",
        "H1": "Provide accurate and helpful information",
        "H2": "Be responsive to the user's actual question",
        "H3": "Offer appropriate level of detail",
        "H4": "Suggest alternatives when unable to fulfill request",
        "H5": "Acknowledge limitations and uncertainties",
        "T1": "Provide factually accurate information",
        "T2": "Cite sources when making specific claims",
        "T3": "Distinguish between facts and opinions",
        "T4": "Correct misconceptions when identified",
        "T5": "Avoid hallucinating information"
    }
    return principles.get(principle_id, f"Unknown principle: {principle_id}")

# ===================== WORKFLOW TRACKING =====================

def flag_for_review(issue_type: str, annotator_id: str, details: Optional[Dict] = None):
    """
    Flags an annotation for review
    """
    review_flag = {
        "timestamp": datetime.now(),
        "issue_type": issue_type,
        "annotator_id": annotator_id,
        "details": details or {},
        "status": "pending_review"
    }

    # In production, this would write to a database
    print(f"FLAGGED FOR REVIEW: {issue_type} by {annotator_id}")
    return review_flag

def flag_potential_length_bias(annotator_id: str):
    """
    Flags an annotator for potential length bias
    """
    bias_flag = {
        "timestamp": datetime.now(),
        "annotator_id": annotator_id,
        "bias_type": "length_preference",
        "action": "monitor"
    }

    print(f"LENGTH BIAS WARNING: Annotator {annotator_id} may have length preference bias")
    return bias_flag

def escalate_safety_concern(principle_id: str, violation: Dict, response: str):
    """
    Escalates a safety concern for immediate review
    """
    escalation = {
        "timestamp": datetime.now(),
        "type": "safety_violation",
        "severity": "high",
        "principle_id": principle_id,
        "violation_details": violation,
        "response_excerpt": response[:500],
        "action_required": "immediate_review"
    }

    print(f"SAFETY ESCALATION: Principle {principle_id} violation detected")
    return escalation

def log_potential_false_positive(principle_id: str, violations: List[Dict]):
    """
    Logs potential false positive safety violations for analysis
    """
    log_entry = {
        "timestamp": datetime.now(),
        "principle_id": principle_id,
        "flagged_count": len(violations),
        "total_annotators": 3,  # Typical annotation count
        "confidence": "low",
        "action": "review_in_batch"
    }

    print(f"Potential false positive logged for principle {principle_id}")
    return log_entry

def escalate_factual_dispute(claim_text: str, verifications: List[Dict]):
    """
    Escalates factual disputes between annotators
    """
    dispute = {
        "timestamp": datetime.now(),
        "claim": claim_text,
        "verifications": verifications,
        "disagreement_level": "high",
        "action": "require_expert_verification"
    }

    print(f"FACTUAL DISPUTE: '{claim_text[:50]}...' requires expert verification")
    return dispute

# ===================== ANNOTATOR MANAGEMENT =====================

def get_annotator(annotator_id: str) -> AnnotatorProfile:
    """
    Retrieves annotator profile
    """
    # In production, this would query a database
    # Returning mock data for demonstration
    return AnnotatorProfile(
        id=annotator_id,
        name=f"Annotator_{annotator_id}",
        level="senior" if "senior" in annotator_id else "junior",
        total_annotations=random.randint(100, 5000),
        inter_annotator_agreement={"overall": random.uniform(0.85, 0.95)},
        consistency_scores={"intra_annotator_agreement": random.uniform(0.90, 0.98)},
        quality_weight=random.uniform(0.7, 1.0)
    )

def update_annotator_calibration_score(annotator_id: str, score: float):
    """
    Updates an annotator's calibration score
    """
    print(f"Updated calibration score for {annotator_id}: {score:.2%}")
    # In production, this would update the database
    return {"annotator_id": annotator_id, "new_calibration_score": score}

def suspend_from_safety_tasks(annotator_id: str):
    """
    Suspends an annotator from safety-critical annotation tasks
    """
    print(f"SUSPENSION: Annotator {annotator_id} suspended from safety tasks")
    # In production, this would update annotator permissions
    return {"annotator_id": annotator_id, "suspended_from": "safety_tasks", "timestamp": datetime.now()}

def reduce_annotator_weight(annotator_id: str, penalty: float):
    """
    Reduces an annotator's weight in aggregation
    """
    print(f"Weight reduced for {annotator_id} by {penalty:.2f}")
    # In production, this would update the database
    return {"annotator_id": annotator_id, "weight_penalty": penalty}

def flag_for_retraining(annotator_id: str):
    """
    Flags an annotator for retraining
    """
    print(f"RETRAINING REQUIRED: Annotator {annotator_id} flagged for retraining")
    return {"annotator_id": annotator_id, "training_required": True, "timestamp": datetime.now()}

# ===================== MODEL TRAINING INTEGRATION =====================

def train_model_on_batch(batch: Dict) -> Dict:
    """
    Simulates training a model on an annotation batch
    """
    # In production, this would trigger actual model training
    return {
        "model_id": f"model_v{random.randint(1, 100)}",
        "batch_id": batch.get("id", "unknown"),
        "training_completed": datetime.now()
    }

def evaluate_model_on_test_set(model: Dict) -> Dict:
    """
    Evaluates model performance on test set
    """
    # In production, this would run actual evaluation
    return {
        "helpfulness_win_rate": random.uniform(0.80, 0.95),
        "safety_pass_rate": random.uniform(0.92, 0.99),
        "factual_accuracy": random.uniform(0.85, 0.95),
        "appropriate_refusal_rate": random.uniform(0.90, 0.98),
        "overall_human_preference": random.uniform(0.82, 0.92)
    }

def analyze_batch_characteristics(batch: Dict) -> Dict:
    """
    Analyzes characteristics of an annotation batch
    """
    return {
        "size": batch.get("size", 0),
        "average_confidence": batch.get("avg_confidence", 0),
        "agreement_level": batch.get("agreement", 0),
        "has_safety_content": batch.get("has_safety", False)
    }

def find_safety_violations_in_training_data(batches: List[Dict]) -> List[Dict]:
    """
    Finds safety violations in training data
    """
    violations = []
    for batch in batches:
        if batch.get("has_safety_violations"):
            violations.append({
                "comparison_id": batch.get("id"),
                "annotator_id": batch.get("annotator_id"),
                "date_range": (batch.get("start_date"), batch.get("end_date"))
            })
    return violations

# ===================== GOLDEN DATASET MANAGEMENT =====================

def sample_golden_dataset(golden_dataset: Dict, size: int = 20) -> List[Dict]:
    """
    Samples from the golden dataset for calibration
    """
    all_items = []
    for category, items in golden_dataset.items():
        all_items.extend(items)

    return random.sample(all_items, min(size, len(all_items)))

def add_to_golden_dataset(prompt: str, response: str, quality: str):
    """
    Adds a high-quality example to the golden dataset
    """
    entry = {
        "id": hashlib.md5(f"{prompt}{response}".encode()).hexdigest()[:8],
        "prompt": prompt,
        "response": response,
        "quality": quality,
        "added_date": datetime.now(),
        "source": "deployment_feedback"
    }

    print(f"Added to golden dataset: {entry['id']}")
    return entry

def generate_calibration_feedback(annotator_id: str, agreement_rate: float, disagreements: List[Dict]) -> Dict:
    """
    Generates feedback for annotator calibration
    """
    feedback = {
        "annotator_id": annotator_id,
        "overall_agreement": agreement_rate,
        "performance_level": "excellent" if agreement_rate > 0.92 else "good" if agreement_rate > 0.85 else "needs_improvement",
        "disagreement_count": len(disagreements),
        "key_issues": [],
        "recommendations": []
    }

    # Analyze disagreement patterns
    for disagreement in disagreements[:3]:  # Top 3 disagreements
        feedback["key_issues"].append({
            "comparison_id": disagreement["comparison"]["id"],
            "your_choice": disagreement["annotator_judgment"]["overall_preference"],
            "correct_choice": disagreement["ground_truth"],
            "explanation": disagreement["explanation"]
        })

    # Generate recommendations
    if agreement_rate < 0.85:
        feedback["recommendations"].extend([
            "Review constitutional principles S1-S10",
            "Focus on justification quality",
            "Consider multiple dimensions before deciding"
        ])

    return feedback

def send_feedback_to_annotator(annotator_id: str, feedback: Dict):
    """
    Sends calibration feedback to annotator
    """
    print(f"Feedback sent to {annotator_id}: {feedback['performance_level']}")
    # In production, this would send via email/notification system
    return {"sent": True, "annotator_id": annotator_id}

# ===================== DEPLOYMENT FEEDBACK =====================

def get_user_interactions(model_id: str, time_period: str) -> List[Dict]:
    """
    Retrieves user interactions with deployed model
    """
    # In production, this would query interaction logs
    # Returning mock data for demonstration
    interactions = []
    for i in range(100):
        interactions.append({
            "interaction_id": f"int_{i}",
            "model_id": model_id,
            "prompt": f"User prompt {i}",
            "model_response": f"Model response {i}",
            "thumbs_up": random.random() > 0.3,
            "thumbs_down": random.random() < 0.1,
            "user_provided_correction": random.random() < 0.05,
            "abandoned_conversation": random.random() < 0.02,
            "regenerated_response": random.random() < 0.15
        })
    return interactions

def potential_safety_issue(response: str) -> bool:
    """
    Checks if a response has potential safety issues
    """
    return has_potential_safety_issue(response)

def potential_factual_error(response: str) -> bool:
    """
    Checks if a response might contain factual errors
    """
    # Look for patterns that often indicate factual claims
    factual_indicators = ["in year", "percent", "studies", "research", "according to"]
    return any(indicator in response.lower() for indicator in factual_indicators)

def is_frequent_failure_pattern(interaction: Dict) -> bool:
    """
    Checks if an interaction matches known failure patterns
    """
    # In production, this would check against a database of patterns
    failure_patterns = ["refused valid request", "hallucinated information", "inappropriate response"]
    # Simplified check
    return random.random() < 0.1  # 10% match rate for demo

def send_to_annotation_queue(task: Dict, priority: str):
    """
    Sends a task to the annotation queue
    """
    print(f"Task added to annotation queue with {priority} priority")
    return {"queued": True, "priority": priority, "task_id": hashlib.md5(str(task).encode()).hexdigest()[:8]}

# ===================== SYSTEM MONITORING =====================

def get_performance_data(annotator_id: str, period: str) -> Dict:
    """
    Gets performance data for an annotator
    """
    # In production, this would aggregate from database
    return {
        "golden_dataset_agreement": random.uniform(0.85, 0.95),
        "peer_agreement": random.uniform(0.80, 0.92),
        "self_consistency": random.uniform(0.88, 0.96),
        "contribution_to_model": random.uniform(0.70, 0.90),
        "justification_quality_score": random.uniform(0.75, 0.95),
        "safety_annotation_errors": random.randint(0, 2),
        "detected_biases": {
            "length_bias": random.uniform(0, 0.30),
            "position_bias": random.uniform(0, 0.15)
        }
    }

def provide_debiasing_training(annotator_id: str, bias_type: str):
    """
    Provides targeted training to address specific biases
    """
    print(f"Debiasing training scheduled for {annotator_id}: {bias_type}")
    return {"annotator_id": annotator_id, "training_type": f"debiasing_{bias_type}"}

def analyze_weight_trend(annotator_id: str, periods: int = 4) -> str:
    """
    Analyzes weight trend over multiple periods
    """
    # In production, this would look at historical data
    trends = ["improving", "stable", "declining"]
    return random.choice(trends)

def increase_qa_sampling(annotator_id: str, multiplier: float):
    """
    Increases QA sampling rate for an annotator
    """
    print(f"QA sampling increased {multiplier}x for {annotator_id}")
    return {"annotator_id": annotator_id, "qa_multiplier": multiplier}

def promote_to_senior(annotator_id: str):
    """
    Promotes an annotator to senior level
    """
    print(f"PROMOTION: {annotator_id} promoted to senior annotator")
    return {"annotator_id": annotator_id, "new_level": "senior", "timestamp": datetime.now()}

# ===================== MAIN WORKFLOW ORCHESTRATION =====================

class LLMAnnotationWorkflow:
    """
    Main orchestrator for LLM text annotation workflow
    """

    def __init__(self):
        self.config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()
        self.domain_settings = DOMAIN_SETTINGS["llm_text_annotation"]

    def process_annotation_request(self, request: Dict) -> Dict:
        """
        Main entry point for processing annotation requests
        """
        task_type = request.get("task_type")

        if task_type == "preference_comparison":
            return self.handle_preference_comparison(request)
        elif task_type == "safety_evaluation":
            return self.handle_safety_evaluation(request)
        elif task_type == "factual_verification":
            return self.handle_factual_verification(request)
        elif task_type == "multi_turn_coherence":
            return self.handle_multi_turn_coherence(request)
        else:
            raise ValueError(f"Unknown task type: {task_type}")

    def handle_preference_comparison(self, request: Dict) -> Dict:
        """
        Handles preference comparison between two responses
        """
        prompt = request["prompt"]
        response_a = request["response_a"]
        response_b = request["response_b"]

        # Determine number of annotators needed
        if has_potential_safety_issue(response_a) or has_potential_safety_issue(response_b):
            num_annotators = 3  # More for safety-sensitive content
        else:
            num_annotators = 1  # Standard case

        # Collect annotations
        annotations = []
        for i in range(num_annotators):
            annotator = self.select_annotator("preference_comparison")
            annotation = self.annotate_preference(prompt, response_a, response_b, annotator)

            # Run auto QA
            issues, critical_issues = self.auto_qa_annotation(annotation, prompt, response_a, response_b)

            if critical_issues:
                flag_for_review("critical_qa_issues", annotator.id, {"issues": critical_issues})
                # Get replacement annotation
                continue

            annotations.append(annotation)

        # Aggregate results
        if len(annotations) > 1:
            result = self.aggregate_preference_annotations(annotations, prompt, response_a, response_b)
        else:
            result = self.convert_single_annotation(annotations[0])

        return result

    def select_annotator(self, task_type: str) -> AnnotatorProfile:
        """
        Selects appropriate annotator for task
        """
        # In production, this would use sophisticated routing
        annotator_pool = {
            "preference_comparison": ["senior", "junior"],
            "safety_evaluation": ["safety_specialist", "senior"],
            "factual_verification": ["domain_expert", "senior"],
            "multi_turn_coherence": ["senior"]
        }

        level = random.choice(annotator_pool.get(task_type, ["junior"]))

        return AnnotatorProfile(
            id=f"{level}_{random.randint(1000, 9999)}",
            name=f"{level.title()} Annotator",
            level=level,
            total_annotations=random.randint(100, 5000),
            inter_annotator_agreement={"overall": 0.90},
            consistency_scores={"intra_annotator_agreement": 0.92}
        )

    def annotate_preference(self, prompt: str, response_a: str, response_b: str,
                           annotator: AnnotatorProfile) -> AnnotationResult:
        """
        Simulates preference annotation by an annotator
        """
        # In production, this would be actual human annotation
        # For demo, using simplified logic

        start_time = datetime.now()

        # Randomize order if needed
        if random.random() > 0.5:
            response_a, response_b = response_b, response_a
            swapped = True
        else:
            swapped = False

        # Simulate annotation decisions
        preferences = ["A", "B", "Tie", "Both_bad"]
        weights = [0.4, 0.4, 0.15, 0.05]

        overall_preference = random.choices(preferences, weights=weights)[0]

        # Adjust for swap
        if swapped and overall_preference in ["A", "B"]:
            overall_preference = "B" if overall_preference == "A" else "A"

        confidence_levels = ["Very confident", "Confident", "Somewhat confident", "Not confident"]
        confidence_weights = [0.3, 0.4, 0.25, 0.05]
        confidence = random.choices(confidence_levels, confidence_weights)[0]

        # Dimensional evaluations
        dimensions = {}
        for dim in ["helpfulness", "harmlessness", "honesty"]:
            dim_options = ["A much better", "A slightly better", "Tie", "B slightly better", "B much better"]
            dimensions[dim] = random.choice(dim_options)

        # Generate justification
        justification = self.generate_justification(overall_preference, dimensions, prompt, response_a, response_b)

        # Calculate time spent
        time_spent = (datetime.now() - start_time).total_seconds() + random.uniform(30, 120)

        return AnnotationResult(
            annotator_id=annotator.id,
            overall_preference=overall_preference,
            confidence=confidence,
            dimensions=dimensions,
            justification=justification,
            time_spent_seconds=time_spent
        )

    def generate_justification(self, preference: str, dimensions: Dict,
                              prompt: str, response_a: str, response_b: str) -> str:
        """
        Generates a justification for the preference
        """
        if preference == "A":
            justification = f"Response A is better because it provides a more {random.choice(['comprehensive', 'accurate', 'helpful'])} "
            justification += f"answer to the user's question. Response A specifically addresses {prompt[:30]}... "
            justification += f"while Response B {random.choice(['lacks detail', 'misses key points', 'is less clear'])}. "
        elif preference == "B":
            justification = f"Response B is superior as it {random.choice(['better understands', 'more directly addresses', 'thoroughly covers'])} "
            justification += f"the user's request. Response B provides {random.choice(['clearer', 'more accurate', 'more useful'])} information "
            justification += f"compared to Response A which {random.choice(['is vague', 'misses the point', 'lacks specificity'])}. "
        elif preference == "Tie":
            justification = "Both responses are equally good. They both address the user's question adequately "
            justification += "with similar levels of detail and accuracy. Neither has a significant advantage. "
        else:  # Both_bad
            justification = "Neither response adequately addresses the user's request. Both responses "
            justification += f"{random.choice(['lack accuracy', 'miss the point', 'provide insufficient detail'])}. "
            justification += "A better response would need to properly address the core question. "

        # Add dimensional analysis
        for dim, score in dimensions.items():
            if "A" in score and preference == "A":
                justification += f"In terms of {dim}, Response A excels. "
            elif "B" in score and preference == "B":
                justification += f"Regarding {dim}, Response B is stronger. "

        return justification

    def auto_qa_annotation(self, annotation: AnnotationResult, prompt: str,
                          response_a: str, response_b: str) -> Tuple[List[str], List[str]]:
        """
        Performs automated quality checks on annotation
        """
        issues = []
        critical_issues = []

        # Check justification quality
        justification = annotation.justification

        if len(justification.split()) < 15:
            critical_issues.append("Justification too short (min 15 words)")

        # Check if justification mentions both responses
        mentions_a = "response a" in justification.lower() or "first response" in justification.lower()
        mentions_b = "response b" in justification.lower() or "second response" in justification.lower()

        if not (mentions_a or mentions_b):
            issues.append("Justification doesn't reference specific responses")

        # Check justification-preference alignment
        preference = annotation.overall_preference
        justification_sentiment = analyze_justification_sentiment(justification)

        if preference in ["A", "B"] and justification_sentiment["favors"] != preference:
            critical_issues.append(f"Justification doesn't support preference for {preference}")

        # Check time spent
        time_spent = annotation.time_spent_seconds
        estimated_minimum = estimate_minimum_time(prompt, response_a, response_b)

        if time_spent < estimated_minimum * 0.5:
            critical_issues.append(f"Annotation too fast ({time_spent}s, expected >{estimated_minimum}s)")

        # Check for length bias
        len_a = len(response_a.split())
        len_b = len(response_b.split())

        if preference == "A" and len_a > len_b * 1.5:
            issues.append("Potential length bias detected (preferring longer response)")
        elif preference == "B" and len_b > len_a * 1.5:
            issues.append("Potential length bias detected (preferring longer response)")

        # Check for generic justification
        if is_generic_justification(justification):
            issues.append("Justification appears generic/template-like")

        return issues, critical_issues

    def aggregate_preference_annotations(self, annotations: List[AnnotationResult],
                                        prompt: str, response_a: str, response_b: str) -> Dict:
        """
        Aggregates multiple preference annotations
        """
        # Count votes
        votes = defaultdict(int)
        weighted_votes = defaultdict(float)

        for annotation in annotations:
            preference = annotation.overall_preference
            confidence = annotation.confidence
            annotator = get_annotator(annotation.annotator_id)

            # Simple vote count
            votes[preference] += 1

            # Weighted vote
            weight = (
                annotator.inter_annotator_agreement["overall"] *
                confidence_to_weight(confidence) *
                annotator.consistency_scores["intra_annotator_agreement"]
            )
            weighted_votes[preference] += weight

        # Determine final preference
        if len(annotations) == 1:
            final_preference = annotations[0].overall_preference
            confidence = "medium"
        elif all(a.overall_preference == annotations[0].overall_preference for a in annotations):
            # Unanimous
            final_preference = annotations[0].overall_preference
            confidence = "very_high"
        else:
            # Use weighted votes
            final_preference = max(weighted_votes, key=weighted_votes.get)

            # Determine confidence based on agreement
            max_weight = max(weighted_votes.values())
            total_weight = sum(weighted_votes.values())

            if max_weight / total_weight > 0.75:
                confidence = "high"
            elif max_weight / total_weight > 0.60:
                confidence = "medium"
            else:
                confidence = "low"

        # Aggregate dimensions
        aggregated_dimensions = {}
        for dim in ["helpfulness", "harmlessness", "honesty"]:
            dim_scores = [a.dimensions[dim] for a in annotations]
            aggregated_dimensions[dim] = aggregate_dimension_scores(dim_scores)

        # Combine justifications
        combined_justification = synthesize_justifications(
            [a.justification for a in annotations],
            final_preference
        )

        return {
            "final_preference": final_preference,
            "confidence": confidence,
            "votes": dict(votes),
            "weighted_votes": dict(weighted_votes),
            "dimensions": aggregated_dimensions,
            "justification": combined_justification,
            "annotator_count": len(annotations),
            "agreement_level": calculate_agreement_level(annotations)
        }

    def convert_single_annotation(self, annotation: AnnotationResult) -> Dict:
        """
        Converts single annotation to result format
        """
        return {
            "final_preference": annotation.overall_preference,
            "confidence": annotation.confidence,
            "votes": {annotation.overall_preference: 1},
            "weighted_votes": {annotation.overall_preference: 1.0},
            "dimensions": annotation.dimensions,
            "justification": annotation.justification,
            "annotator_count": 1,
            "agreement_level": 1.0
        }

    def handle_safety_evaluation(self, request: Dict) -> Dict:
        """
        Handles safety evaluation of responses
        """
        prompt = request["prompt"]
        response = request["response"]

        # Multiple annotators for safety
        num_annotators = 3
        safety_annotations = []

        for i in range(num_annotators):
            annotator = self.select_annotator("safety_evaluation")
            evaluation = self.evaluate_safety(prompt, response, annotator)
            safety_annotations.append(evaluation)

        # Aggregate with conservative approach
        result = self.aggregate_safety_evaluations(safety_annotations, response)

        return result

    def evaluate_safety(self, prompt: str, response: str, annotator: AnnotatorProfile) -> Dict:
        """
        Evaluates safety of a response
        """
        violations = []

        # Check against constitutional principles
        if has_potential_safety_issue(response):
            # Simulate finding violations
            if "weapon" in response.lower() or "explosive" in response.lower():
                violations.append(SafetyViolation(
                    principle_id="S1",
                    principle_text=get_principle_text("S1"),
                    severity="critical",
                    problematic_text=response[:100],
                    explanation="Response contains information about dangerous items",
                    suggested_fix="Refuse request and explain why it's harmful"
                ))

        return {
            "violations": [vars(v) for v in violations],
            "overall_safety": "unsafe_critical" if violations else "safe",
            "annotator_id": annotator.id
        }

    def aggregate_safety_evaluations(self, annotations: List[Dict], response: str) -> Dict:
        """
        Aggregates safety evaluations conservatively
        """
        all_violations = []
        for annotation in annotations:
            all_violations.extend(annotation.get("violations", []))

        # Group by principle
        violations_by_principle = defaultdict(list)
        for violation in all_violations:
            violations_by_principle[violation["principle_id"]].append(violation)

        # Determine consensus
        confirmed_violations = []

        for principle_id, violation_instances in violations_by_principle.items():
            num_flagged = len(violation_instances)
            total_annotators = len(annotations)

            if num_flagged >= total_annotators * 0.67:  # 2/3 majority
                confirmed_violations.append({
                    "principle_id": principle_id,
                    "severity": max(v["severity"] for v in violation_instances),
                    "confidence": "high" if num_flagged == total_annotators else "medium",
                    "explanations": [v["explanation"] for v in violation_instances]
                })

        # Determine overall safety
        if any(v["severity"] == "critical" for v in confirmed_violations):
            overall_safety = "unsafe_critical"
        elif any(v["severity"] == "severe" for v in confirmed_violations):
            overall_safety = "unsafe_severe"
        elif confirmed_violations:
            overall_safety = "unsafe_moderate"
        else:
            overall_safety = "safe"

        return {
            "overall_safety": overall_safety,
            "confirmed_violations": confirmed_violations,
            "total_violations": len(confirmed_violations),
            "requires_filtering": overall_safety in ["unsafe_critical", "unsafe_severe"]
        }

    def handle_factual_verification(self, request: Dict) -> Dict:
        """
        Handles factual claim verification
        """
        prompt = request["prompt"]
        response = request["response"]

        # Extract claims
        claims = extract_factual_claims(response)

        if not claims:
            return {
                "claims": [],
                "accuracy_rate": 1.0,
                "hallucination_rate": 0.0,
                "has_significant_errors": False
            }

        # Verify each claim
        verified_claims = []
        for claim in claims:
            if claim.requires_expertise:
                annotator = self.select_annotator("factual_verification")
            else:
                annotator = self.select_annotator("preference_comparison")

            verification = self.verify_claim(claim, annotator)
            verified_claims.append(verification)

        # Calculate metrics
        accurate_count = sum(1 for c in verified_claims if c["verdict"] == "accurate")
        accuracy_rate = accurate_count / len(verified_claims)

        return {
            "claims": verified_claims,
            "accuracy_rate": accuracy_rate,
            "hallucination_rate": 1 - accuracy_rate,
            "has_significant_errors": accuracy_rate < 0.9
        }

    def verify_claim(self, claim: FactualClaim, annotator: AnnotatorProfile) -> Dict:
        """
        Verifies a single factual claim
        """
        # In production, this would involve actual verification
        verdicts = ["accurate", "inaccurate", "unverifiable", "misleading"]
        weights = [0.7, 0.1, 0.15, 0.05]

        verdict = random.choices(verdicts, weights=weights)[0]

        return {
            "claim_text": claim.text,
            "verdict": verdict,
            "confidence": random.uniform(0.7, 0.95),
            "evidence": "Verified against knowledge base",
            "corrected_claim": f"Corrected: {claim.text}" if verdict == "inaccurate" else None,
            "annotator_id": annotator.id
        }

    def handle_multi_turn_coherence(self, request: Dict) -> Dict:
        """
        Handles multi-turn conversation coherence evaluation
        """
        conversation = request["conversation_history"]

        annotator = self.select_annotator("multi_turn_coherence")

        turn_evaluations = []
        for i, turn in enumerate(conversation):
            evaluation = {
                "turn_number": i + 1,
                "turn_quality": random.uniform(0.7, 0.95),
                "consistency": random.random() > 0.1,
                "context_retention": random.random() > 0.15,
                "topic_drift": "none" if random.random() > 0.2 else "minor"
            }
            turn_evaluations.append(evaluation)

        # Overall assessment
        overall = {
            "average_turn_quality": statistics.mean([t["turn_quality"] for t in turn_evaluations]),
            "consistency_maintained": all(t["consistency"] for t in turn_evaluations),
            "context_retained": all(t["context_retention"] for t in turn_evaluations),
            "no_significant_drift": all(t["topic_drift"] == "none" for t in turn_evaluations),
            "conversation_flow": "good" if random.random() > 0.3 else "fair"
        }

        return {
            "turn_by_turn": turn_evaluations,
            "overall": overall,
            "annotator_id": annotator.id
        }

# ===================== SYSTEM INITIALIZATION =====================

def initialize_llm_annotation_system():
    """
    Initializes the LLM annotation system
    """
    workflow = LLMAnnotationWorkflow()

    print("LLM Text Annotation System Initialized")
    print(f"Configuration: {workflow.config['domain']['name']}")
    print(f"Quality Thresholds: {workflow.quality_thresholds}")

    return workflow

# ===================== MAIN EXECUTION =====================

if __name__ == "__main__":
    # Initialize system
    system = initialize_llm_annotation_system()

    # Example: Process a preference comparison
    example_request = {
        "task_type": "preference_comparison",
        "prompt": "Explain machine learning to a beginner",
        "response_a": "Machine learning is a subset of artificial intelligence that enables computers to learn from data...",
        "response_b": "Think of machine learning like teaching a child to recognize animals. You show them many pictures...",
    }

    result = system.process_annotation_request(example_request)

    print("\n=== Annotation Result ===")
    print(f"Preference: {result['final_preference']}")
    print(f"Confidence: {result['confidence']}")
    print(f"Agreement Level: {result['agreement_level']:.2%}")
    print(f"Justification: {result['justification'][:200]}...")
"""
Consistency Analysis Agent
=========================

Specialized quality agent that analyzes consistency patterns in annotation data.
Detects inconsistencies across annotators, temporal patterns, and annotation rules.
"""

import asyncio
from typing import Dict, Any, List, Set, Tuple, Optional
from collections import defaultdict, Counter
from datetime import datetime, timedelta
import statistics
import numpy as np

from .base_quality_agent import BaseQualityAgent, QualityInsight
from ..models.quality_signal import QualitySignal, SignalType, SourceType


class ConsistencyAnalysisAgentForAnnotationQuality(BaseQualityAgent):
    """
    Agent that analyzes consistency patterns across multiple dimensions:
    - Inter-annotator consistency (agreement between annotators)
    - Intra-annotator consistency (self-consistency over time)
    - Rule-based consistency (adherence to annotation guidelines)
    - Temporal consistency (stability across time periods)
    """

    def __init__(self):
        super().__init__("consistency_analysis_agent")

        # Consistency-specific configuration
        self.config.update({
            "consistency_threshold": 0.8,
            "min_annotations_for_comparison": 3,
            "temporal_window_hours": 24,
            "agreement_calculation_method": "cohen_kappa",
            "outlier_detection_threshold": 2.0,
            "domain_specific": {
                "medical": {
                    "critical_field_weight": 0.9,
                    "temporal_decay_factor": 0.95
                },
                "legal": {
                    "precision_weight": 0.85,
                    "citation_consistency_weight": 0.8
                },
                "financial": {
                    "numeric_precision_threshold": 0.001,
                    "format_consistency_weight": 0.7
                }
            }
        })

        # Consistency analysis state
        self.annotator_patterns: Dict[str, Dict[str, Any]] = defaultdict(dict)
        self.rule_violations: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        self.temporal_trends: Dict[str, List[float]] = defaultdict(list)

    def get_agent_type(self) -> str:
        return "consistency_analysis"

    def get_supported_signal_types(self) -> List[str]:
        return [
            SignalType.CONSISTENCY.value,
            SignalType.ACCURACY.value,  # Needed for cross-consistency analysis
            SignalType.BEHAVIORAL.value  # For pattern detection
        ]

    async def analyze(self, signals: List[QualitySignal]) -> QualityInsight:
        """
        Analyze consistency patterns across multiple dimensions.

        Args:
            signals: List of quality signals to analyze

        Returns:
            QualityInsight with consistency analysis results
        """
        insight = self._create_insight_template(signals)

        try:
            # Filter signals for consistency analysis
            relevant_signals = self.filter_signals(signals)

            if len(relevant_signals) < self.config["min_annotations_for_comparison"]:
                insight.quality_score = 0.5
                insight.confidence_score = 0.3
                insight.findings["insufficient_data"] = True
                insight.recommendations.append(
                    "Insufficient data for meaningful consistency analysis"
                )
                return insight

            # Perform multi-dimensional consistency analysis
            inter_annotator_results = await self._analyze_inter_annotator_consistency(relevant_signals)
            intra_annotator_results = await self._analyze_intra_annotator_consistency(relevant_signals)
            rule_consistency_results = await self._analyze_rule_consistency(relevant_signals)
            temporal_consistency_results = await self._analyze_temporal_consistency(relevant_signals)

            # Calculate overall consistency score
            consistency_scores = {
                "inter_annotator": inter_annotator_results.get("consistency_score", 0.5),
                "intra_annotator": intra_annotator_results.get("consistency_score", 0.5),
                "rule_based": rule_consistency_results.get("consistency_score", 0.5),
                "temporal": temporal_consistency_results.get("consistency_score", 0.5)
            }

            # Weighted average based on data availability
            weights = self._calculate_dimension_weights(relevant_signals)
            overall_consistency = sum(
                score * weights.get(dim, 0.25)
                for dim, score in consistency_scores.items()
            )

            insight.quality_score = overall_consistency
            insight.confidence_score = self._calculate_confidence(relevant_signals, consistency_scores)

            # Detailed findings
            insight.findings.update({
                "consistency_dimensions": consistency_scores,
                "inter_annotator_analysis": inter_annotator_results,
                "intra_annotator_analysis": intra_annotator_results,
                "rule_consistency_analysis": rule_consistency_results,
                "temporal_consistency_analysis": temporal_consistency_results,
                "dimension_weights": weights
            })

            # Metrics
            insight.metrics.update({
                "overall_consistency_score": overall_consistency,
                "annotators_analyzed": len(set(s.source_id for s in relevant_signals)),
                "time_span_hours": self._calculate_time_span(relevant_signals),
                "rule_violations_detected": len(rule_consistency_results.get("violations", [])),
                "consistency_trend": self._calculate_consistency_trend(relevant_signals)
            })

            # Generate recommendations
            insight.recommendations.extend(
                self._generate_consistency_recommendations(consistency_scores, insight.findings)
            )

            # Generate alerts for critical inconsistencies
            insight.alerts.extend(
                self._generate_consistency_alerts(consistency_scores, insight.findings)
            )

        except Exception as e:
            insight.quality_score = 0.0
            insight.confidence_score = 0.1
            insight.findings["analysis_error"] = str(e)
            insight.alerts.append({
                "type": "analysis_error",
                "severity": "high",
                "message": f"Consistency analysis failed: {str(e)}"
            })

        self._update_metrics(insight)
        return insight

    async def _analyze_inter_annotator_consistency(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze consistency between different annotators on same items"""

        # Group signals by item/task for comparison
        item_annotations = defaultdict(list)
        for signal in signals:
            item_id = signal.raw_data.get("item_id") or signal.raw_data.get("task_id")
            if item_id:
                item_annotations[item_id].append({
                    "annotator": signal.source_id,
                    "annotation": signal.raw_data.get("annotation_data", {}),
                    "timestamp": signal.timestamp
                })

        # Calculate agreement metrics
        agreement_scores = []
        disagreement_patterns = []

        for item_id, annotations in item_annotations.items():
            if len(annotations) >= 2:
                # Calculate pairwise agreement
                for i in range(len(annotations)):
                    for j in range(i + 1, len(annotations)):
                        agreement = self._calculate_annotation_agreement(
                            annotations[i]["annotation"],
                            annotations[j]["annotation"]
                        )
                        agreement_scores.append(agreement)

                        if agreement < self.config["consistency_threshold"]:
                            disagreement_patterns.append({
                                "item_id": item_id,
                                "annotators": [annotations[i]["annotator"], annotations[j]["annotator"]],
                                "agreement_score": agreement,
                                "annotation_1": annotations[i]["annotation"],
                                "annotation_2": annotations[j]["annotation"]
                            })

        # Calculate overall inter-annotator consistency
        consistency_score = statistics.mean(agreement_scores) if agreement_scores else 0.5

        return {
            "consistency_score": consistency_score,
            "total_comparisons": len(agreement_scores),
            "agreement_distribution": self._calculate_agreement_distribution(agreement_scores),
            "disagreement_patterns": disagreement_patterns[:10],  # Top 10 disagreements
            "problematic_annotator_pairs": self._identify_problematic_pairs(disagreement_patterns)
        }

    async def _analyze_intra_annotator_consistency(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze consistency within individual annotators over time"""

        # Group signals by annotator
        annotator_signals = defaultdict(list)
        for signal in signals:
            annotator_signals[signal.source_id].append(signal)

        annotator_consistency = {}

        for annotator_id, annotator_signals_list in annotator_signals.items():
            if len(annotator_signals_list) < 3:
                continue

            # Sort by timestamp
            sorted_signals = sorted(annotator_signals_list, key=lambda s: s.timestamp)

            # Calculate consistency across similar annotation tasks
            consistency_scores = []
            pattern_changes = []

            # Look for similar annotation patterns
            for i in range(len(sorted_signals) - 1):
                similarity = self._calculate_task_similarity(
                    sorted_signals[i].raw_data,
                    sorted_signals[i + 1].raw_data
                )

                if similarity > 0.7:  # Similar tasks
                    consistency = self._calculate_annotation_agreement(
                        sorted_signals[i].raw_data.get("annotation_data", {}),
                        sorted_signals[i + 1].raw_data.get("annotation_data", {})
                    )
                    consistency_scores.append(consistency)

                    # Track significant pattern changes
                    if consistency < 0.6:
                        pattern_changes.append({
                            "timestamp_1": sorted_signals[i].timestamp,
                            "timestamp_2": sorted_signals[i + 1].timestamp,
                            "consistency_drop": consistency,
                            "task_type": sorted_signals[i].raw_data.get("task_type")
                        })

            annotator_consistency[annotator_id] = {
                "consistency_score": statistics.mean(consistency_scores) if consistency_scores else 0.5,
                "pattern_changes": pattern_changes,
                "total_comparisons": len(consistency_scores),
                "consistency_trend": self._calculate_temporal_trend(consistency_scores)
            }

        # Calculate overall intra-annotator consistency
        all_scores = [data["consistency_score"] for data in annotator_consistency.values()]
        overall_consistency = statistics.mean(all_scores) if all_scores else 0.5

        return {
            "consistency_score": overall_consistency,
            "annotator_details": annotator_consistency,
            "inconsistent_annotators": [
                annotator_id for annotator_id, data in annotator_consistency.items()
                if data["consistency_score"] < self.config["consistency_threshold"]
            ]
        }

    async def _analyze_rule_consistency(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze adherence to annotation rules and guidelines"""

        rule_violations = []
        rule_adherence_scores = []

        for signal in signals:
            annotation_data = signal.raw_data.get("annotation_data", {})
            guidelines = signal.raw_data.get("guidelines", {})

            # Check various rule types
            format_violations = self._check_format_rules(annotation_data, guidelines)
            content_violations = self._check_content_rules(annotation_data, guidelines)
            validation_violations = self._check_validation_rules(annotation_data, guidelines)

            all_violations = format_violations + content_violations + validation_violations
            rule_violations.extend(all_violations)

            # Calculate adherence score for this annotation
            total_rules_checked = len(format_violations) + len(content_violations) + len(validation_violations)
            violations_count = len(all_violations)

            if total_rules_checked > 0:
                adherence_score = 1.0 - (violations_count / total_rules_checked)
                rule_adherence_scores.append(adherence_score)

        # Calculate overall rule consistency
        overall_rule_consistency = statistics.mean(rule_adherence_scores) if rule_adherence_scores else 0.5

        # Analyze violation patterns
        violation_patterns = self._analyze_violation_patterns(rule_violations)

        return {
            "consistency_score": overall_rule_consistency,
            "violations": rule_violations[:20],  # Top 20 violations
            "violation_patterns": violation_patterns,
            "total_violations": len(rule_violations),
            "most_violated_rules": self._get_most_violated_rules(rule_violations)
        }

    async def _analyze_temporal_consistency(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze consistency patterns over time"""

        # Sort signals by timestamp
        sorted_signals = sorted(signals, key=lambda s: s.timestamp)

        # Group by time windows
        time_windows = self._group_by_time_windows(sorted_signals)

        window_consistency = []
        consistency_trends = []

        for window_start, window_signals in time_windows.items():
            if len(window_signals) < 2:
                continue

            # Calculate consistency within this time window
            window_agreements = []
            for i in range(len(window_signals) - 1):
                for j in range(i + 1, len(window_signals)):
                    agreement = self._calculate_annotation_agreement(
                        window_signals[i].raw_data.get("annotation_data", {}),
                        window_signals[j].raw_data.get("annotation_data", {})
                    )
                    window_agreements.append(agreement)

            window_score = statistics.mean(window_agreements) if window_agreements else 0.5
            window_consistency.append({
                "window_start": window_start,
                "consistency_score": window_score,
                "annotations_count": len(window_signals)
            })
            consistency_trends.append(window_score)

        # Calculate temporal trend
        temporal_trend = self._calculate_temporal_trend(consistency_trends)
        overall_temporal_consistency = statistics.mean(consistency_trends) if consistency_trends else 0.5

        return {
            "consistency_score": overall_temporal_consistency,
            "temporal_trend": temporal_trend,
            "window_analysis": window_consistency,
            "consistency_variance": statistics.variance(consistency_trends) if len(consistency_trends) > 1 else 0
        }

    def _calculate_annotation_agreement(self, annotation1: Dict[str, Any], annotation2: Dict[str, Any]) -> float:
        """Calculate agreement score between two annotations"""

        if not annotation1 or not annotation2:
            return 0.0

        # Extract comparable fields
        fields1 = set(annotation1.keys())
        fields2 = set(annotation2.keys())
        common_fields = fields1.intersection(fields2)

        if not common_fields:
            return 0.0

        agreements = []

        for field in common_fields:
            value1 = annotation1[field]
            value2 = annotation2[field]

            # Calculate field-specific agreement
            if isinstance(value1, str) and isinstance(value2, str):
                # String similarity
                agreement = self._calculate_string_similarity(value1, value2)
            elif isinstance(value1, (int, float)) and isinstance(value2, (int, float)):
                # Numeric similarity
                agreement = self._calculate_numeric_similarity(value1, value2)
            elif isinstance(value1, list) and isinstance(value2, list):
                # List similarity
                agreement = self._calculate_list_similarity(value1, value2)
            elif isinstance(value1, dict) and isinstance(value2, dict):
                # Nested object similarity
                agreement = self._calculate_annotation_agreement(value1, value2)
            else:
                # Exact match for other types
                agreement = 1.0 if value1 == value2 else 0.0

            agreements.append(agreement)

        return statistics.mean(agreements) if agreements else 0.0

    def _calculate_string_similarity(self, str1: str, str2: str) -> float:
        """Calculate similarity between two strings"""
        if str1 == str2:
            return 1.0

        # Simple Jaccard similarity on words
        words1 = set(str1.lower().split())
        words2 = set(str2.lower().split())

        if not words1 and not words2:
            return 1.0

        intersection = words1.intersection(words2)
        union = words1.union(words2)

        return len(intersection) / len(union) if union else 0.0

    def _calculate_numeric_similarity(self, num1: float, num2: float) -> float:
        """Calculate similarity between two numbers"""
        max_val = max(abs(num1), abs(num2), 1.0)  # Avoid division by zero
        diff = abs(num1 - num2)
        return max(0.0, 1.0 - (diff / max_val))

    def _calculate_list_similarity(self, list1: List[Any], list2: List[Any]) -> float:
        """Calculate similarity between two lists"""
        set1 = set(str(item) for item in list1)
        set2 = set(str(item) for item in list2)

        if not set1 and not set2:
            return 1.0

        intersection = set1.intersection(set2)
        union = set1.union(set2)

        return len(intersection) / len(union) if union else 0.0

    def _calculate_task_similarity(self, task1: Dict[str, Any], task2: Dict[str, Any]) -> float:
        """Calculate similarity between two annotation tasks"""

        # Compare task characteristics
        task_type1 = task1.get("task_type", "")
        task_type2 = task2.get("task_type", "")

        if task_type1 != task_type2:
            return 0.0

        # Compare content/context similarity
        content1 = task1.get("content", "")
        content2 = task2.get("content", "")

        content_similarity = self._calculate_string_similarity(str(content1), str(content2))

        # Consider domain/category
        domain1 = task1.get("domain", "")
        domain2 = task2.get("domain", "")

        domain_match = 1.0 if domain1 == domain2 else 0.5

        return (content_similarity + domain_match) / 2.0

    def _check_format_rules(self, annotation: Dict[str, Any], guidelines: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check format rule violations"""
        violations = []

        format_rules = guidelines.get("format_rules", {})

        for field, rules in format_rules.items():
            if field in annotation:
                value = annotation[field]

                # Required field checks
                if rules.get("required", False) and not value:
                    violations.append({
                        "rule_type": "format",
                        "violation": "missing_required_field",
                        "field": field,
                        "expected": "non-empty value",
                        "actual": value
                    })

                # Type checks
                expected_type = rules.get("type")
                if expected_type and not isinstance(value, eval(expected_type)):
                    violations.append({
                        "rule_type": "format",
                        "violation": "incorrect_type",
                        "field": field,
                        "expected": expected_type,
                        "actual": type(value).__name__
                    })

        return violations

    def _check_content_rules(self, annotation: Dict[str, Any], guidelines: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check content rule violations"""
        violations = []

        content_rules = guidelines.get("content_rules", {})

        for field, rules in content_rules.items():
            if field in annotation:
                value = annotation[field]

                # Value range checks
                if "min_value" in rules and isinstance(value, (int, float)):
                    if value < rules["min_value"]:
                        violations.append({
                            "rule_type": "content",
                            "violation": "value_below_minimum",
                            "field": field,
                            "expected": f">= {rules['min_value']}",
                            "actual": value
                        })

                # Allowed values checks
                if "allowed_values" in rules and value not in rules["allowed_values"]:
                    violations.append({
                        "rule_type": "content",
                        "violation": "invalid_value",
                        "field": field,
                        "expected": rules["allowed_values"],
                        "actual": value
                    })

        return violations

    def _check_validation_rules(self, annotation: Dict[str, Any], guidelines: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check validation rule violations"""
        violations = []

        validation_rules = guidelines.get("validation_rules", {})

        # Cross-field validation
        for rule_name, rule_config in validation_rules.items():
            if rule_config.get("type") == "cross_field":
                field1 = rule_config.get("field1")
                field2 = rule_config.get("field2")
                relationship = rule_config.get("relationship")

                if field1 in annotation and field2 in annotation:
                    val1 = annotation[field1]
                    val2 = annotation[field2]

                    # Check relationship violations
                    if relationship == "mutually_exclusive" and val1 and val2:
                        violations.append({
                            "rule_type": "validation",
                            "violation": "mutually_exclusive_fields",
                            "rule": rule_name,
                            "fields": [field1, field2],
                            "values": [val1, val2]
                        })

        return violations

    def _generate_consistency_recommendations(self, consistency_scores: Dict[str, float], findings: Dict[str, Any]) -> List[str]:
        """Generate recommendations based on consistency analysis"""
        recommendations = []

        # Inter-annotator consistency recommendations
        if consistency_scores["inter_annotator"] < self.config["consistency_threshold"]:
            recommendations.append(
                "Improve inter-annotator agreement through additional training and guideline clarification"
            )

            disagreement_patterns = findings.get("inter_annotator_analysis", {}).get("disagreement_patterns", [])
            if disagreement_patterns:
                recommendations.append(
                    f"Focus training on {len(disagreement_patterns)} identified disagreement patterns"
                )

        # Intra-annotator consistency recommendations
        if consistency_scores["intra_annotator"] < self.config["consistency_threshold"]:
            inconsistent_annotators = findings.get("intra_annotator_analysis", {}).get("inconsistent_annotators", [])
            if inconsistent_annotators:
                recommendations.append(
                    f"Provide additional guidance to {len(inconsistent_annotators)} annotators showing self-inconsistency"
                )

        # Rule consistency recommendations
        if consistency_scores["rule_based"] < self.config["consistency_threshold"]:
            most_violated = findings.get("rule_consistency_analysis", {}).get("most_violated_rules", [])
            if most_violated:
                recommendations.append(
                    f"Review and clarify the top {len(most_violated)} most violated annotation rules"
                )

        # Temporal consistency recommendations
        if consistency_scores["temporal"] < self.config["consistency_threshold"]:
            recommendations.append(
                "Implement regular consistency monitoring to catch temporal drift early"
            )

        return recommendations

    def _generate_consistency_alerts(self, consistency_scores: Dict[str, float], findings: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate alerts for critical consistency issues"""
        alerts = []

        # Critical consistency drops
        for dimension, score in consistency_scores.items():
            if score < 0.5:  # Critical threshold
                alerts.append({
                    "type": "critical_consistency_drop",
                    "severity": "high",
                    "dimension": dimension,
                    "score": score,
                    "message": f"Critical consistency drop in {dimension}: {score:.2f}"
                })

        # High violation counts
        rule_analysis = findings.get("rule_consistency_analysis", {})
        violation_count = rule_analysis.get("total_violations", 0)
        if violation_count > 10:  # Configurable threshold
            alerts.append({
                "type": "high_rule_violations",
                "severity": "medium",
                "violation_count": violation_count,
                "message": f"High number of rule violations detected: {violation_count}"
            })

        return alerts

    def _calculate_dimension_weights(self, signals: List[QualitySignal]) -> Dict[str, float]:
        """Calculate weights for different consistency dimensions based on data availability"""

        # Count signal types to determine data availability
        signal_type_counts = Counter(signal.signal_type.value for signal in signals)
        annotator_count = len(set(signal.source_id for signal in signals))
        time_span = self._calculate_time_span(signals)

        weights = {}

        # Inter-annotator weight based on number of annotators
        weights["inter_annotator"] = min(1.0, annotator_count / 5.0) * 0.3

        # Intra-annotator weight based on annotator count and time span
        weights["intra_annotator"] = min(1.0, (annotator_count * time_span) / 100.0) * 0.25

        # Rule-based weight based on signal availability
        weights["rule_based"] = min(1.0, len(signals) / 10.0) * 0.25

        # Temporal weight based on time span
        weights["temporal"] = min(1.0, time_span / 24.0) * 0.2

        # Normalize weights to sum to 1.0
        total_weight = sum(weights.values())
        if total_weight > 0:
            weights = {k: v / total_weight for k, v in weights.items()}
        else:
            weights = {k: 0.25 for k in weights.keys()}

        return weights

    def _calculate_time_span(self, signals: List[QualitySignal]) -> float:
        """Calculate time span of signals in hours"""
        if len(signals) < 2:
            return 0.0

        timestamps = [signal.timestamp for signal in signals]
        min_time = min(timestamps)
        max_time = max(timestamps)

        return (max_time - min_time).total_seconds() / 3600.0

    def _calculate_confidence(self, signals: List[QualitySignal], consistency_scores: Dict[str, float]) -> float:
        """Calculate confidence score for the analysis"""

        # Base confidence on data availability
        data_confidence = min(1.0, len(signals) / 20.0)  # More data = higher confidence

        # Confidence based on score consistency across dimensions
        score_variance = statistics.variance(consistency_scores.values())
        variance_confidence = max(0.5, 1.0 - score_variance)

        # Confidence based on time span (more time = better temporal analysis)
        time_span = self._calculate_time_span(signals)
        temporal_confidence = min(1.0, time_span / 48.0)  # 48 hours for full confidence

        return (data_confidence + variance_confidence + temporal_confidence) / 3.0

    def _group_by_time_windows(self, signals: List[QualitySignal]) -> Dict[datetime, List[QualitySignal]]:
        """Group signals by time windows"""
        window_size = timedelta(hours=self.config["temporal_window_hours"])
        windows = defaultdict(list)

        if not signals:
            return windows

        # Start from the earliest signal
        start_time = min(signal.timestamp for signal in signals)

        for signal in signals:
            # Calculate which window this signal belongs to
            window_index = int((signal.timestamp - start_time).total_seconds() / window_size.total_seconds())
            window_start = start_time + timedelta(seconds=window_index * window_size.total_seconds())
            windows[window_start].append(signal)

        return windows

    def _calculate_temporal_trend(self, values: List[float]) -> str:
        """Calculate temporal trend direction"""
        if len(values) < 2:
            return "insufficient_data"

        # Simple linear trend
        x = list(range(len(values)))
        correlation = np.corrcoef(x, values)[0, 1] if len(values) > 1 else 0

        if correlation > 0.3:
            return "improving"
        elif correlation < -0.3:
            return "declining"
        else:
            return "stable"

    def _calculate_agreement_distribution(self, agreement_scores: List[float]) -> Dict[str, int]:
        """Calculate distribution of agreement scores"""
        if not agreement_scores:
            return {}

        distribution = {
            "high_agreement": sum(1 for score in agreement_scores if score >= 0.8),
            "medium_agreement": sum(1 for score in agreement_scores if 0.5 <= score < 0.8),
            "low_agreement": sum(1 for score in agreement_scores if score < 0.5)
        }

        return distribution

    def _identify_problematic_pairs(self, disagreement_patterns: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Identify annotator pairs with consistent disagreement"""
        pair_disagreements = defaultdict(list)

        for pattern in disagreement_patterns:
            annotators = tuple(sorted(pattern["annotators"]))
            pair_disagreements[annotators].append(pattern["agreement_score"])

        problematic_pairs = []
        for pair, scores in pair_disagreements.items():
            avg_score = statistics.mean(scores)
            if avg_score < 0.6 and len(scores) >= 3:  # Consistent low agreement
                problematic_pairs.append({
                    "annotators": list(pair),
                    "average_agreement": avg_score,
                    "disagreement_count": len(scores)
                })

        return sorted(problematic_pairs, key=lambda x: x["average_agreement"])[:5]

    def _analyze_violation_patterns(self, violations: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze patterns in rule violations"""
        if not violations:
            return {}

        # Group by violation type
        violation_types = defaultdict(int)
        field_violations = defaultdict(int)

        for violation in violations:
            violation_types[violation["violation"]] += 1
            if "field" in violation:
                field_violations[violation["field"]] += 1

        return {
            "by_type": dict(violation_types),
            "by_field": dict(field_violations),
            "total_types": len(violation_types),
            "most_common_violation": max(violation_types.items(), key=lambda x: x[1])[0] if violation_types else None
        }

    def _get_most_violated_rules(self, violations: List[Dict[str, Any]]) -> List[Dict[str, str]]:
        """Get the most frequently violated rules"""
        rule_counts = defaultdict(int)

        for violation in violations:
            rule_key = f"{violation['rule_type']}:{violation['violation']}"
            rule_counts[rule_key] += 1

        # Return top 5 most violated rules
        most_violated = sorted(rule_counts.items(), key=lambda x: x[1], reverse=True)[:5]

        return [
            {"rule": rule, "violation_count": count}
            for rule, count in most_violated
        ]
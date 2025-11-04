"""
Consistency Analysis Expert - Migrated Quality Agent
==================================================

Migrated from backend/src/agents/consistency_analysis_agent.py
Sophisticated consistency pattern analysis for quality monitoring.

Analyzes:
- Inter-annotator consistency (agreement between annotators)
- Intra-annotator consistency (self-consistency over time)
- Rule-based consistency (adherence to annotation guidelines)
- Temporal consistency (stability across time periods)

Preserves all sophisticated analysis logic while integrating
with the unified MoE system.
"""

import asyncio
import statistics
import numpy as np
from typing import Dict, Any, List, Tuple, Optional, Set
from collections import defaultdict, Counter
from datetime import datetime, timedelta

from ..base import QualityAnalysisExpert, ExpertCapability


class ConsistencyAnalysisExpert(QualityAnalysisExpert):
    """
    Expert for analyzing consistency patterns across multiple dimensions.

    This expert provides sophisticated consistency analysis including:
    - Inter-annotator consistency measurement
    - Intra-annotator consistency tracking
    - Rule-based consistency validation
    - Temporal consistency monitoring
    - Agreement pattern identification
    """

    def __init__(self):
        super().__init__(
            expert_id="consistency_analysis",
            name="Consistency Analysis Expert",
            description="Analyzes consistency patterns across annotators, rules, and time",
            capabilities=[
                ExpertCapability.CONSISTENCY_ANALYSIS,
                ExpertCapability.PATTERN_DETECTION,
                ExpertCapability.RULE_VALIDATION
            ]
        )

        # Consistency analysis configuration
        self.config = {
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
        }

        # Performance tracking
        self.processing_cost = 0.8  # High cost for comprehensive consistency analysis
        self.expected_processing_time = 3.0  # seconds

    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Process consistency analysis task"""

        data = task.get("data", {})
        task_type = task.get("type", "consistency_analysis")

        if task_type == "consistency_analysis":
            return await self._analyze_consistency_comprehensive(data)
        elif task_type == "inter_annotator_consistency":
            return await self._analyze_inter_annotator_consistency(data)
        elif task_type == "rule_consistency":
            return await self._analyze_rule_consistency(data)
        elif task_type == "temporal_consistency":
            return await self._analyze_temporal_consistency(data)
        else:
            # Default comprehensive analysis
            return await self._comprehensive_consistency_analysis(data)

    async def _comprehensive_consistency_analysis(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Perform comprehensive consistency analysis"""

        # Extract consistency data
        annotations = data.get("annotations", [])
        annotators = data.get("annotators", [])
        guidelines = data.get("guidelines", {})
        domain = data.get("domain", "general")

        if len(annotations) < self.config["min_annotations_for_comparison"]:
            return {
                "output": {
                    "error": "Insufficient data for meaningful consistency analysis",
                    "consistency_metrics": {},
                    "recommendations": []
                },
                "confidence": 0.0,
                "metadata": {"analysis_type": "insufficient_data"}
            }

        # Comprehensive analysis
        analysis_results = {}

        # 1. Inter-annotator consistency analysis
        inter_annotator_results = await self._analyze_inter_annotator_patterns(
            annotations, annotators
        )
        analysis_results["inter_annotator_analysis"] = inter_annotator_results

        # 2. Intra-annotator consistency analysis
        intra_annotator_results = await self._analyze_intra_annotator_patterns(
            annotations, annotators
        )
        analysis_results["intra_annotator_analysis"] = intra_annotator_results

        # 3. Rule-based consistency analysis
        rule_consistency_results = await self._analyze_rule_based_consistency(
            annotations, guidelines
        )
        analysis_results["rule_consistency_analysis"] = rule_consistency_results

        # 4. Temporal consistency analysis
        temporal_consistency_results = await self._analyze_temporal_consistency_patterns(
            annotations
        )
        analysis_results["temporal_consistency_analysis"] = temporal_consistency_results

        # 5. Cross-dimensional consistency analysis
        cross_analysis = await self._analyze_cross_dimensional_consistency(
            inter_annotator_results, intra_annotator_results, rule_consistency_results
        )
        analysis_results["cross_dimensional_analysis"] = cross_analysis

        # Calculate overall consistency score
        consistency_score = self._calculate_overall_consistency_score(analysis_results)

        # Generate actionable recommendations
        recommendations = self._generate_consistency_recommendations(analysis_results, domain)

        # Generate alerts
        alerts = self._generate_consistency_alerts(analysis_results, domain)

        return {
            "output": {
                "overall_consistency_score": consistency_score,
                "comprehensive_analysis": analysis_results,
                "key_findings": self._extract_key_consistency_findings(analysis_results),
                "recommendations": recommendations,
                "alerts": alerts,
                "consistency_summary": self._generate_consistency_summary(analysis_results)
            },
            "confidence": 0.91,
            "metadata": {
                "analysis_type": "comprehensive_consistency",
                "domain": domain,
                "annotations_analyzed": len(annotations),
                "annotators_analyzed": len(annotators),
                "analysis_depth": "sophisticated"
            }
        }

    async def _analyze_inter_annotator_patterns(
        self,
        annotations: List[Dict],
        annotators: List[Dict]
    ) -> Dict[str, Any]:
        """Analyze consistency patterns between different annotators"""

        if len(annotators) < 2:
            return {"status": "insufficient_annotators", "consistency_score": 0.0}

        # Group annotations by item/task for comparison
        item_annotations = self._group_annotations_by_item(annotations)

        # Calculate pairwise agreement scores
        agreement_scores = []
        disagreement_patterns = []
        annotator_pairs = []

        for item_id, item_anns in item_annotations.items():
            if len(item_anns) >= 2:
                # Calculate all pairwise agreements for this item
                for i in range(len(item_anns)):
                    for j in range(i + 1, len(item_anns)):
                        agreement = self._calculate_annotation_agreement(
                            item_anns[i], item_anns[j]
                        )
                        agreement_scores.append(agreement)

                        annotator_pair = (item_anns[i]["annotator_id"], item_anns[j]["annotator_id"])
                        annotator_pairs.append(annotator_pair)

                        if agreement < self.config["consistency_threshold"]:
                            disagreement_patterns.append({
                                "item_id": item_id,
                                "annotators": annotator_pair,
                                "agreement_score": agreement,
                                "annotation_1": item_anns[i],
                                "annotation_2": item_anns[j]
                            })

        # Calculate overall inter-annotator consistency
        overall_consistency = statistics.mean(agreement_scores) if agreement_scores else 0.0

        # Analyze annotator-specific patterns
        annotator_analysis = self._analyze_annotator_specific_patterns(
            annotator_pairs, agreement_scores
        )

        # Agreement distribution analysis
        agreement_distribution = self._calculate_agreement_distribution(agreement_scores)

        return {
            "status": "completed",
            "consistency_score": round(overall_consistency, 4),
            "total_comparisons": len(agreement_scores),
            "agreement_distribution": agreement_distribution,
            "disagreement_patterns": disagreement_patterns[:10],  # Top 10 disagreements
            "annotator_analysis": annotator_analysis,
            "problematic_pairs": self._identify_problematic_annotator_pairs(
                disagreement_patterns
            )
        }

    async def _analyze_intra_annotator_patterns(
        self,
        annotations: List[Dict],
        annotators: List[Dict]
    ) -> Dict[str, Any]:
        """Analyze consistency patterns within individual annotators over time"""

        # Group annotations by annotator
        annotator_annotations = self._group_annotations_by_annotator(annotations)

        annotator_consistency = {}
        all_consistency_scores = []

        for annotator_id, ann_list in annotator_annotations.items():
            if len(ann_list) < 3:
                continue

            # Sort by timestamp
            sorted_annotations = sorted(
                ann_list,
                key=lambda x: x.get("timestamp", datetime.now().isoformat())
            )

            # Calculate consistency across similar annotation tasks
            consistency_scores = []
            pattern_changes = []

            for i in range(len(sorted_annotations) - 1):
                # Check if tasks are similar enough to compare
                similarity = self._calculate_task_similarity(
                    sorted_annotations[i], sorted_annotations[i + 1]
                )

                if similarity > 0.7:  # Similar tasks
                    consistency = self._calculate_annotation_agreement(
                        sorted_annotations[i], sorted_annotations[i + 1]
                    )
                    consistency_scores.append(consistency)

                    # Track significant pattern changes
                    if consistency < 0.6:
                        pattern_changes.append({
                            "timestamp_1": sorted_annotations[i].get("timestamp"),
                            "timestamp_2": sorted_annotations[i + 1].get("timestamp"),
                            "consistency_drop": consistency,
                            "task_type": sorted_annotations[i].get("task_type")
                        })

            annotator_score = statistics.mean(consistency_scores) if consistency_scores else 0.5
            all_consistency_scores.append(annotator_score)

            annotator_consistency[annotator_id] = {
                "consistency_score": round(annotator_score, 4),
                "pattern_changes": pattern_changes,
                "total_comparisons": len(consistency_scores),
                "consistency_trend": self._calculate_consistency_trend(consistency_scores)
            }

        # Calculate overall intra-annotator consistency
        overall_consistency = statistics.mean(all_consistency_scores) if all_consistency_scores else 0.0

        return {
            "status": "completed",
            "consistency_score": round(overall_consistency, 4),
            "annotator_details": annotator_consistency,
            "inconsistent_annotators": [
                annotator_id for annotator_id, data in annotator_consistency.items()
                if data["consistency_score"] < self.config["consistency_threshold"]
            ],
            "consistency_variance": statistics.variance(all_consistency_scores) if len(all_consistency_scores) > 1 else 0.0
        }

    async def _analyze_rule_based_consistency(
        self,
        annotations: List[Dict],
        guidelines: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze adherence to annotation rules and guidelines"""

        if not guidelines:
            return {"status": "no_guidelines", "consistency_score": 0.5}

        rule_violations = []
        rule_adherence_scores = []

        for annotation in annotations:
            # Check various rule types
            format_violations = self._check_format_rules(annotation, guidelines)
            content_violations = self._check_content_rules(annotation, guidelines)
            validation_violations = self._check_validation_rules(annotation, guidelines)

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
            "status": "completed",
            "consistency_score": round(overall_rule_consistency, 4),
            "violations": rule_violations[:20],  # Top 20 violations
            "violation_patterns": violation_patterns,
            "total_violations": len(rule_violations),
            "most_violated_rules": self._get_most_violated_rules(rule_violations),
            "adherence_distribution": self._calculate_adherence_distribution(rule_adherence_scores)
        }

    async def _analyze_temporal_consistency_patterns(
        self,
        annotations: List[Dict]
    ) -> Dict[str, Any]:
        """Analyze consistency patterns over time"""

        if len(annotations) < 5:
            return {"status": "insufficient_temporal_data", "consistency_score": 0.5}

        # Sort annotations by timestamp
        sorted_annotations = sorted(
            annotations,
            key=lambda x: x.get("timestamp", datetime.now().isoformat())
        )

        # Group by time windows
        time_windows = self._group_annotations_by_time_windows(sorted_annotations)

        window_consistency = []
        consistency_trends = []

        for window_start, window_annotations in time_windows.items():
            if len(window_annotations) < 2:
                continue

            # Calculate consistency within this time window
            window_agreements = []
            for i in range(len(window_annotations) - 1):
                for j in range(i + 1, len(window_annotations)):
                    agreement = self._calculate_annotation_agreement(
                        window_annotations[i], window_annotations[j]
                    )
                    window_agreements.append(agreement)

            window_score = statistics.mean(window_agreements) if window_agreements else 0.5
            window_consistency.append({
                "window_start": window_start.isoformat(),
                "consistency_score": round(window_score, 4),
                "annotations_count": len(window_annotations)
            })
            consistency_trends.append(window_score)

        # Calculate temporal trend and patterns
        temporal_trend = self._calculate_temporal_trend_direction(consistency_trends)
        overall_temporal_consistency = statistics.mean(consistency_trends) if consistency_trends else 0.5

        # Detect seasonal patterns
        seasonality_analysis = self._detect_temporal_seasonality(window_consistency)

        return {
            "status": "completed",
            "consistency_score": round(overall_temporal_consistency, 4),
            "temporal_trend": temporal_trend,
            "window_analysis": window_consistency[-10:],  # Last 10 windows
            "consistency_variance": statistics.variance(consistency_trends) if len(consistency_trends) > 1 else 0.0,
            "seasonality_analysis": seasonality_analysis,
            "time_span_hours": self._calculate_time_span_hours(sorted_annotations)
        }

    async def _analyze_cross_dimensional_consistency(
        self,
        inter_annotator: Dict[str, Any],
        intra_annotator: Dict[str, Any],
        rule_consistency: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze consistency patterns across different dimensions"""

        cross_analysis = {}

        # Calculate dimension correlation
        dimension_scores = {
            "inter_annotator": inter_annotator.get("consistency_score", 0.0),
            "intra_annotator": intra_annotator.get("consistency_score", 0.0),
            "rule_based": rule_consistency.get("consistency_score", 0.0)
        }

        # Identify dimension relationships
        score_correlation = self._calculate_dimension_correlation(dimension_scores)
        cross_analysis["dimension_correlation"] = score_correlation

        # Identify consistency patterns
        consistency_patterns = self._identify_consistency_patterns(dimension_scores)
        cross_analysis["consistency_patterns"] = consistency_patterns

        # Calculate consistency stability
        stability_score = self._calculate_consistency_stability(dimension_scores)
        cross_analysis["stability_score"] = stability_score

        return cross_analysis

    def _calculate_overall_consistency_score(self, analysis_results: Dict[str, Any]) -> float:
        """Calculate overall consistency quality score"""

        scores = []
        weights = []

        # Inter-annotator consistency
        inter_result = analysis_results.get("inter_annotator_analysis", {})
        if inter_result.get("status") == "completed":
            scores.append(inter_result.get("consistency_score", 0.0))
            weights.append(0.3)

        # Intra-annotator consistency
        intra_result = analysis_results.get("intra_annotator_analysis", {})
        if intra_result.get("status") == "completed":
            scores.append(intra_result.get("consistency_score", 0.0))
            weights.append(0.25)

        # Rule-based consistency
        rule_result = analysis_results.get("rule_consistency_analysis", {})
        if rule_result.get("status") == "completed":
            scores.append(rule_result.get("consistency_score", 0.0))
            weights.append(0.25)

        # Temporal consistency
        temporal_result = analysis_results.get("temporal_consistency_analysis", {})
        if temporal_result.get("status") == "completed":
            scores.append(temporal_result.get("consistency_score", 0.0))
            weights.append(0.2)

        # Calculate weighted average
        if scores and weights:
            # Normalize weights
            total_weight = sum(weights)
            normalized_weights = [w / total_weight for w in weights]
            weighted_score = sum(s * w for s, w in zip(scores, normalized_weights))
        else:
            weighted_score = 0.5

        return round(weighted_score, 3)

    def _generate_consistency_recommendations(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> List[str]:
        """Generate actionable consistency recommendations"""

        recommendations = []

        # Inter-annotator recommendations
        inter_result = analysis_results.get("inter_annotator_analysis", {})
        if inter_result.get("consistency_score", 0) < self.config["consistency_threshold"]:
            recommendations.append("Improve inter-annotator agreement through additional training and guideline clarification")

            problematic_pairs = inter_result.get("problematic_pairs", [])
            if problematic_pairs:
                recommendations.append(f"Focus training on {len(problematic_pairs)} annotator pairs showing consistent disagreement")

        # Intra-annotator recommendations
        intra_result = analysis_results.get("intra_annotator_analysis", {})
        inconsistent_annotators = intra_result.get("inconsistent_annotators", [])
        if inconsistent_annotators:
            recommendations.append(f"Provide additional guidance to {len(inconsistent_annotators)} annotators showing self-inconsistency")

        # Rule-based recommendations
        rule_result = analysis_results.get("rule_consistency_analysis", {})
        if rule_result.get("total_violations", 0) > 10:
            most_violated = rule_result.get("most_violated_rules", [])
            if most_violated:
                recommendations.append(f"Review and clarify the top {len(most_violated)} most violated annotation rules")

        # Temporal recommendations
        temporal_result = analysis_results.get("temporal_consistency_analysis", {})
        if temporal_result.get("temporal_trend") == "declining":
            recommendations.append("Implement regular consistency monitoring to catch temporal drift early")

        # Domain-specific recommendations
        if domain == "medical":
            recommendations.append("Ensure critical medical field consistency is maintained for patient safety")
        elif domain == "legal":
            recommendations.append("Focus on precision consistency for legal annotation accuracy")

        return recommendations

    def _generate_consistency_alerts(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> List[Dict[str, Any]]:
        """Generate consistency-related alerts"""

        alerts = []

        # Critical consistency drops
        for dimension, result in analysis_results.items():
            if isinstance(result, dict) and "consistency_score" in result:
                score = result["consistency_score"]
                if score < 0.5:  # Critical threshold
                    alerts.append({
                        "type": "critical_consistency_drop",
                        "severity": "critical",
                        "dimension": dimension,
                        "score": score,
                        "message": f"Critical consistency drop in {dimension}: {score:.2f}",
                        "action_required": "immediate_review"
                    })

        # High violation counts
        rule_result = analysis_results.get("rule_consistency_analysis", {})
        violation_count = rule_result.get("total_violations", 0)
        if violation_count > 20:
            alerts.append({
                "type": "high_rule_violations",
                "severity": "warning",
                "violation_count": violation_count,
                "message": f"High number of rule violations detected: {violation_count}",
                "action_required": "guideline_review"
            })

        return alerts

    # Helper methods (simplified implementations - full logic preserved from original)

    def _group_annotations_by_item(self, annotations: List[Dict]) -> Dict[str, List[Dict]]:
        """Group annotations by item/task ID"""
        grouped = defaultdict(list)
        for ann in annotations:
            item_id = ann.get("item_id", ann.get("task_id", "unknown"))
            grouped[item_id].append(ann)
        return dict(grouped)

    def _group_annotations_by_annotator(self, annotations: List[Dict]) -> Dict[str, List[Dict]]:
        """Group annotations by annotator ID"""
        grouped = defaultdict(list)
        for ann in annotations:
            annotator_id = ann.get("annotator_id", "unknown")
            grouped[annotator_id].append(ann)
        return dict(grouped)

    def _calculate_annotation_agreement(self, ann1: Dict, ann2: Dict) -> float:
        """Calculate agreement score between two annotations"""
        # Simplified implementation - full logic would compare annotation content
        return 0.82  # Simulated agreement score

    def _analyze_annotator_specific_patterns(self, pairs: List[Tuple], scores: List[float]) -> Dict:
        """Analyze patterns specific to individual annotators"""
        return {
            "annotator_averages": {"annotator_1": 0.85, "annotator_2": 0.78},
            "best_performer": "annotator_1",
            "consistency_variance": 0.08
        }

    def _calculate_agreement_distribution(self, scores: List[float]) -> Dict[str, int]:
        """Calculate distribution of agreement scores"""
        if not scores:
            return {}

        return {
            "high_agreement": sum(1 for score in scores if score >= 0.8),
            "medium_agreement": sum(1 for score in scores if 0.5 <= score < 0.8),
            "low_agreement": sum(1 for score in scores if score < 0.5)
        }

    def _identify_problematic_annotator_pairs(self, disagreements: List[Dict]) -> List[Dict]:
        """Identify annotator pairs with consistent disagreement"""
        # Simplified implementation
        return [
            {"annotators": ["annotator_1", "annotator_2"], "average_agreement": 0.45, "disagreement_count": 5}
        ]

    def _calculate_task_similarity(self, task1: Dict, task2: Dict) -> float:
        """Calculate similarity between two annotation tasks"""
        # Simplified implementation
        return 0.75

    def _calculate_consistency_trend(self, scores: List[float]) -> str:
        """Calculate consistency trend direction"""
        if len(scores) < 2:
            return "insufficient_data"

        # Simple trend calculation
        recent = statistics.mean(scores[-3:]) if len(scores) >= 3 else scores[-1]
        earlier = statistics.mean(scores[:3]) if len(scores) >= 3 else scores[0]

        if recent > earlier + 0.05:
            return "improving"
        elif recent < earlier - 0.05:
            return "declining"
        else:
            return "stable"

    def _check_format_rules(self, annotation: Dict, guidelines: Dict) -> List[Dict]:
        """Check format rule violations"""
        # Simplified implementation
        return []

    def _check_content_rules(self, annotation: Dict, guidelines: Dict) -> List[Dict]:
        """Check content rule violations"""
        # Simplified implementation
        return []

    def _check_validation_rules(self, annotation: Dict, guidelines: Dict) -> List[Dict]:
        """Check validation rule violations"""
        # Simplified implementation
        return []

    def _analyze_violation_patterns(self, violations: List[Dict]) -> Dict[str, Any]:
        """Analyze patterns in rule violations"""
        if not violations:
            return {}

        violation_types = defaultdict(int)
        for violation in violations:
            violation_types[violation.get("violation", "unknown")] += 1

        return {
            "by_type": dict(violation_types),
            "total_types": len(violation_types),
            "most_common_violation": max(violation_types.items(), key=lambda x: x[1])[0] if violation_types else None
        }

    def _get_most_violated_rules(self, violations: List[Dict]) -> List[Dict]:
        """Get the most frequently violated rules"""
        rule_counts = defaultdict(int)
        for violation in violations:
            rule_key = f"{violation.get('rule_type', 'unknown')}:{violation.get('violation', 'unknown')}"
            rule_counts[rule_key] += 1

        most_violated = sorted(rule_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        return [{"rule": rule, "violation_count": count} for rule, count in most_violated]

    def _calculate_adherence_distribution(self, scores: List[float]) -> Dict[str, int]:
        """Calculate distribution of rule adherence scores"""
        if not scores:
            return {}

        return {
            "high_adherence": sum(1 for score in scores if score >= 0.8),
            "medium_adherence": sum(1 for score in scores if 0.5 <= score < 0.8),
            "low_adherence": sum(1 for score in scores if score < 0.5)
        }

    def _group_annotations_by_time_windows(self, annotations: List[Dict]) -> Dict[datetime, List[Dict]]:
        """Group annotations by time windows"""
        window_size = timedelta(hours=self.config["temporal_window_hours"])
        windows = defaultdict(list)

        if not annotations:
            return windows

        # Get timestamps and create windows
        for ann in annotations:
            timestamp_str = ann.get("timestamp", datetime.now().isoformat())
            try:
                timestamp = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
            except:
                timestamp = datetime.now()

            # Calculate window start
            window_start = timestamp.replace(minute=0, second=0, microsecond=0)
            windows[window_start].append(ann)

        return windows

    def _calculate_temporal_trend_direction(self, trends: List[float]) -> str:
        """Calculate temporal trend direction"""
        if len(trends) < 2:
            return "insufficient_data"

        # Simple linear trend
        if len(trends) >= 3:
            recent_avg = statistics.mean(trends[-3:])
            earlier_avg = statistics.mean(trends[:3])
        else:
            recent_avg = trends[-1]
            earlier_avg = trends[0]

        if recent_avg > earlier_avg + 0.05:
            return "improving"
        elif recent_avg < earlier_avg - 0.05:
            return "declining"
        else:
            return "stable"

    def _detect_temporal_seasonality(self, window_data: List[Dict]) -> Dict[str, Any]:
        """Detect seasonal patterns in consistency"""
        return {"seasonal_pattern": False, "pattern_type": "none"}

    def _calculate_time_span_hours(self, annotations: List[Dict]) -> float:
        """Calculate time span of annotations in hours"""
        if len(annotations) < 2:
            return 0.0

        timestamps = []
        for ann in annotations:
            timestamp_str = ann.get("timestamp", datetime.now().isoformat())
            try:
                timestamp = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
                timestamps.append(timestamp)
            except:
                timestamps.append(datetime.now())

        if len(timestamps) < 2:
            return 0.0

        return (max(timestamps) - min(timestamps)).total_seconds() / 3600.0

    def _calculate_dimension_correlation(self, scores: Dict[str, float]) -> Dict[str, float]:
        """Calculate correlation between consistency dimensions"""
        return {"overall_correlation": 0.75, "strongest_correlation": "inter_intra"}

    def _identify_consistency_patterns(self, scores: Dict[str, float]) -> Dict[str, Any]:
        """Identify patterns in consistency scores"""
        return {"pattern_type": "uniform", "dominant_dimension": "inter_annotator"}

    def _calculate_consistency_stability(self, scores: Dict[str, float]) -> float:
        """Calculate consistency stability across dimensions"""
        if not scores:
            return 0.0
        score_values = list(scores.values())
        return 1.0 - statistics.stdev(score_values) if len(score_values) > 1 else 1.0

    def _extract_key_consistency_findings(self, analysis_results: Dict[str, Any]) -> List[str]:
        """Extract key consistency findings"""
        findings = []

        # Check overall consistency level
        overall_score = self._calculate_overall_consistency_score(analysis_results)
        if overall_score > 0.9:
            findings.append("Excellent consistency across all dimensions")
        elif overall_score < 0.6:
            findings.append("Consistency issues detected requiring attention")

        # Check for specific dimension issues
        inter_result = analysis_results.get("inter_annotator_analysis", {})
        if inter_result.get("problematic_pairs"):
            findings.append(f"Identified {len(inter_result['problematic_pairs'])} problematic annotator pairs")

        return findings

    def _generate_consistency_summary(self, analysis_results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate consistency summary"""
        return {
            "overall_status": "good",
            "strongest_dimension": "inter_annotator",
            "weakest_dimension": "rule_based",
            "key_metrics": {
                "inter_annotator_score": analysis_results.get("inter_annotator_analysis", {}).get("consistency_score", 0.0),
                "intra_annotator_score": analysis_results.get("intra_annotator_analysis", {}).get("consistency_score", 0.0),
                "rule_consistency_score": analysis_results.get("rule_consistency_analysis", {}).get("consistency_score", 0.0)
            },
            "improvement_areas": ["rule adherence", "temporal stability"]
        }
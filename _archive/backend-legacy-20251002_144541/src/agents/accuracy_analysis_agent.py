"""
Accuracy Analysis Agent
=======================

Specialized quality agent that analyzes annotation accuracy against ground truth
and provides detailed accuracy metrics and recommendations.
"""

import statistics
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta

from .base_quality_agent import BaseQualityAgent, QualityInsight
from ..models.quality_signal import QualitySignal, SignalType


class AccuracyAnalysisAgentForAnnotationQuality(BaseQualityAgent):
    """
    Agent specialized in analyzing annotation accuracy.

    Capabilities:
    - Multi-class classification metrics (precision, recall, F1)
    - Boundary quality assessment (IoU, DICE coefficient)
    - Confidence-weighted accuracy
    - Domain-specific accuracy measures
    - Accuracy trend analysis
    - Comparative accuracy across annotators/agents
    """

    def __init__(self):
        super().__init__("AccuracyAnalysisAgentForAnnotationQuality")

        # Accuracy-specific configuration
        self.config.update({
            "min_precision_threshold": 0.7,
            "min_recall_threshold": 0.7,
            "min_f1_threshold": 0.75,
            "iou_threshold": 0.5,
            "dice_threshold": 0.7,
            "confidence_weighting": True,
            "trend_analysis_window": 100,  # Number of recent signals for trend
            "comparative_analysis": True
        })

        # Domain-specific thresholds
        self.domain_thresholds = {
            "medical": {
                "min_precision": 0.85,
                "min_recall": 0.90,  # High recall critical in medical
                "min_f1": 0.87,
                "iou_threshold": 0.7,
                "dice_threshold": 0.8
            },
            "legal": {
                "min_precision": 0.90,  # High precision critical in legal
                "min_recall": 0.75,
                "min_f1": 0.82,
                "iou_threshold": 0.6,
                "dice_threshold": 0.7
            },
            "entertainment": {
                "min_precision": 0.70,
                "min_recall": 0.70,
                "min_f1": 0.70,
                "iou_threshold": 0.5,
                "dice_threshold": 0.6
            }
        }

    def get_agent_type(self) -> str:
        """Return agent type"""
        return "accuracy_analysis"

    def get_supported_signal_types(self) -> List[str]:
        """Return supported signal types"""
        return ["accuracy"]

    async def analyze(self, signals: List[QualitySignal]) -> QualityInsight:
        """
        Analyze accuracy signals and generate insights.

        Args:
            signals: List of accuracy-related quality signals

        Returns:
            QualityInsight with detailed accuracy analysis
        """
        # Filter to accuracy signals only
        accuracy_signals = self.filter_signals(signals)

        if not accuracy_signals:
            return self._create_empty_insight(signals)

        # Create insight template
        insight = self._create_insight_template(accuracy_signals)

        # Extract accuracy metrics from signals
        accuracy_data = self._extract_accuracy_data(accuracy_signals)

        # Calculate core accuracy metrics
        core_metrics = self._calculate_core_metrics(accuracy_data)

        # Calculate domain-specific metrics
        domain_metrics = self._calculate_domain_metrics(accuracy_data, accuracy_signals)

        # Perform trend analysis
        trend_analysis = self._analyze_accuracy_trends(accuracy_signals)

        # Comparative analysis across sources
        comparative_analysis = self._analyze_comparative_accuracy(accuracy_signals)

        # Generate recommendations
        recommendations = self._generate_accuracy_recommendations(
            core_metrics, domain_metrics, trend_analysis, comparative_analysis
        )

        # Generate alerts
        alerts = self._generate_accuracy_alerts(core_metrics, domain_metrics)

        # Calculate overall quality score
        quality_score = self._calculate_overall_accuracy_score(
            core_metrics, domain_metrics, trend_analysis
        )

        # Calculate confidence score
        confidence_score = self._calculate_confidence_score(accuracy_signals, core_metrics)

        # Populate insight
        insight.quality_score = quality_score
        insight.confidence_score = confidence_score
        insight.metrics = {**core_metrics, **domain_metrics}
        insight.findings = {
            "core_metrics": core_metrics,
            "domain_metrics": domain_metrics,
            "trend_analysis": trend_analysis,
            "comparative_analysis": comparative_analysis
        }
        insight.recommendations = recommendations
        insight.alerts = alerts

        # Update agent metrics
        self._update_metrics(insight)

        return insight

    def _extract_accuracy_data(self, signals: List[QualitySignal]) -> List[Dict[str, Any]]:
        """Extract accuracy data from signals"""
        accuracy_data = []

        for signal in signals:
            data = {
                "signal_id": signal.signal_id,
                "source_id": signal.source_id,
                "source_type": signal.source_type.value,
                "timestamp": signal.timestamp,
                "project_id": signal.project_id,
                "item_id": signal.item_id
            }

            # Extract metrics from processed_data
            processed = signal.processed_data
            data.update({
                "precision": processed.get("precision", 0.0),
                "recall": processed.get("recall", 0.0),
                "f1_score": processed.get("f1_score", 0.0),
                "iou_score": processed.get("iou_score", 0.0),
                "dice_score": processed.get("dice_score", 0.0),
                "accuracy": processed.get("accuracy", 0.0),
                "confidence": processed.get("confidence", 1.0),
                "support": processed.get("support", 1)
            })

            # Domain-specific metrics
            data.update({
                "sensitivity": processed.get("sensitivity", data["recall"]),
                "specificity": processed.get("specificity", 0.0),
                "balanced_accuracy": processed.get("balanced_accuracy", 0.0)
            })

            accuracy_data.append(data)

        return accuracy_data

    def _calculate_core_metrics(self, accuracy_data: List[Dict[str, Any]]) -> Dict[str, float]:
        """Calculate core accuracy metrics"""
        if not accuracy_data:
            return {}

        # Weighted averages (by support/confidence)
        total_support = sum(data["support"] * data["confidence"] for data in accuracy_data)

        if total_support == 0:
            return {}

        weighted_precision = sum(
            data["precision"] * data["support"] * data["confidence"]
            for data in accuracy_data
        ) / total_support

        weighted_recall = sum(
            data["recall"] * data["support"] * data["confidence"]
            for data in accuracy_data
        ) / total_support

        weighted_f1 = sum(
            data["f1_score"] * data["support"] * data["confidence"]
            for data in accuracy_data
        ) / total_support

        # Boundary metrics (if available)
        iou_scores = [data["iou_score"] for data in accuracy_data if data["iou_score"] > 0]
        dice_scores = [data["dice_score"] for data in accuracy_data if data["dice_score"] > 0]

        core_metrics = {
            "weighted_precision": round(weighted_precision, 4),
            "weighted_recall": round(weighted_recall, 4),
            "weighted_f1": round(weighted_f1, 4),
            "macro_precision": round(statistics.mean([d["precision"] for d in accuracy_data]), 4),
            "macro_recall": round(statistics.mean([d["recall"] for d in accuracy_data]), 4),
            "macro_f1": round(statistics.mean([d["f1_score"] for d in accuracy_data]), 4),
        }

        # Add boundary metrics if available
        if iou_scores:
            core_metrics["mean_iou"] = round(statistics.mean(iou_scores), 4)
            core_metrics["min_iou"] = round(min(iou_scores), 4)

        if dice_scores:
            core_metrics["mean_dice"] = round(statistics.mean(dice_scores), 4)
            core_metrics["min_dice"] = round(min(dice_scores), 4)

        # Variance metrics
        if len(accuracy_data) > 1:
            core_metrics["precision_variance"] = round(statistics.variance([d["precision"] for d in accuracy_data]), 4)
            core_metrics["recall_variance"] = round(statistics.variance([d["recall"] for d in accuracy_data]), 4)
            core_metrics["f1_variance"] = round(statistics.variance([d["f1_score"] for d in accuracy_data]), 4)

        return core_metrics

    def _calculate_domain_metrics(
        self,
        accuracy_data: List[Dict[str, Any]],
        signals: List[QualitySignal]
    ) -> Dict[str, float]:
        """Calculate domain-specific accuracy metrics"""
        domain_metrics = {}

        # Determine domain from project context
        domains = set()
        for signal in signals:
            if "medical" in signal.project_id.lower():
                domains.add("medical")
            elif "legal" in signal.project_id.lower():
                domains.add("legal")
            elif "entertainment" in signal.project_id.lower():
                domains.add("entertainment")

        # Medical domain metrics
        if "medical" in domains:
            sensitivity_scores = [d["sensitivity"] for d in accuracy_data if d["sensitivity"] > 0]
            specificity_scores = [d["specificity"] for d in accuracy_data if d["specificity"] > 0]

            if sensitivity_scores:
                domain_metrics["medical_sensitivity"] = round(statistics.mean(sensitivity_scores), 4)
            if specificity_scores:
                domain_metrics["medical_specificity"] = round(statistics.mean(specificity_scores), 4)

            # Balanced accuracy for medical (important for imbalanced classes)
            balanced_acc_scores = [d["balanced_accuracy"] for d in accuracy_data if d["balanced_accuracy"] > 0]
            if balanced_acc_scores:
                domain_metrics["medical_balanced_accuracy"] = round(statistics.mean(balanced_acc_scores), 4)

        # Legal domain metrics (focus on precision)
        if "legal" in domains:
            high_precision_items = len([d for d in accuracy_data if d["precision"] >= 0.9])
            domain_metrics["legal_high_precision_rate"] = round(high_precision_items / len(accuracy_data), 4)

        # Entertainment domain metrics (focus on speed-quality balance)
        if "entertainment" in domains:
            # Calculate efficiency-accuracy score
            efficiency_scores = []
            for data in accuracy_data:
                # Assume processing time is in metadata or use confidence as proxy
                efficiency = data["confidence"] * data["f1_score"]
                efficiency_scores.append(efficiency)

            if efficiency_scores:
                domain_metrics["entertainment_efficiency_score"] = round(statistics.mean(efficiency_scores), 4)

        return domain_metrics

    def _analyze_accuracy_trends(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze accuracy trends over time"""
        if len(signals) < 5:
            return {"trend": "insufficient_data"}

        # Sort signals by timestamp
        sorted_signals = sorted(signals, key=lambda s: s.timestamp)

        # Calculate rolling accuracy
        window_size = min(10, len(sorted_signals) // 2)
        rolling_f1 = []

        for i in range(window_size, len(sorted_signals)):
            window_signals = sorted_signals[i-window_size:i]
            window_f1 = statistics.mean([
                s.processed_data.get("f1_score", 0.0) for s in window_signals
            ])
            rolling_f1.append(window_f1)

        if len(rolling_f1) < 2:
            return {"trend": "insufficient_data"}

        # Calculate trend
        recent_avg = statistics.mean(rolling_f1[-3:])
        earlier_avg = statistics.mean(rolling_f1[:3])
        trend_direction = recent_avg - earlier_avg

        trend_analysis = {
            "trend_direction": "improving" if trend_direction > 0.02 else "declining" if trend_direction < -0.02 else "stable",
            "trend_magnitude": round(abs(trend_direction), 4),
            "recent_average": round(recent_avg, 4),
            "historical_average": round(earlier_avg, 4),
            "volatility": round(statistics.stdev(rolling_f1), 4) if len(rolling_f1) > 1 else 0.0
        }

        return trend_analysis

    def _analyze_comparative_accuracy(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Compare accuracy across different sources"""
        if not self.config["comparative_analysis"]:
            return {}

        source_metrics = {}

        # Group by source
        for signal in signals:
            source_id = signal.source_id
            if source_id not in source_metrics:
                source_metrics[source_id] = {
                    "precision_scores": [],
                    "recall_scores": [],
                    "f1_scores": [],
                    "count": 0
                }

            source_metrics[source_id]["precision_scores"].append(signal.processed_data.get("precision", 0.0))
            source_metrics[source_id]["recall_scores"].append(signal.processed_data.get("recall", 0.0))
            source_metrics[source_id]["f1_scores"].append(signal.processed_data.get("f1_score", 0.0))
            source_metrics[source_id]["count"] += 1

        # Calculate averages and rankings
        source_rankings = {}
        for source_id, metrics in source_metrics.items():
            avg_f1 = statistics.mean(metrics["f1_scores"])
            avg_precision = statistics.mean(metrics["precision_scores"])
            avg_recall = statistics.mean(metrics["recall_scores"])

            source_rankings[source_id] = {
                "average_f1": round(avg_f1, 4),
                "average_precision": round(avg_precision, 4),
                "average_recall": round(avg_recall, 4),
                "sample_count": metrics["count"],
                "consistency": round(1 - statistics.stdev(metrics["f1_scores"]), 4) if len(metrics["f1_scores"]) > 1 else 1.0
            }

        # Identify top and bottom performers
        sorted_by_f1 = sorted(source_rankings.items(), key=lambda x: x[1]["average_f1"], reverse=True)

        comparative_analysis = {
            "source_rankings": source_rankings,
            "top_performer": sorted_by_f1[0] if sorted_by_f1 else None,
            "bottom_performer": sorted_by_f1[-1] if sorted_by_f1 else None,
            "performance_gap": round(sorted_by_f1[0][1]["average_f1"] - sorted_by_f1[-1][1]["average_f1"], 4) if len(sorted_by_f1) > 1 else 0.0
        }

        return comparative_analysis

    def _generate_accuracy_recommendations(
        self,
        core_metrics: Dict[str, float],
        domain_metrics: Dict[str, float],
        trend_analysis: Dict[str, Any],
        comparative_analysis: Dict[str, Any]
    ) -> List[str]:
        """Generate actionable accuracy recommendations"""
        recommendations = []

        # Core metric recommendations
        if core_metrics.get("weighted_precision", 0) < self.config["min_precision_threshold"]:
            recommendations.append(f"Precision below threshold ({core_metrics.get('weighted_precision', 0):.2f}). Review annotation guidelines for clarity.")

        if core_metrics.get("weighted_recall", 0) < self.config["min_recall_threshold"]:
            recommendations.append(f"Recall below threshold ({core_metrics.get('weighted_recall', 0):.2f}). Check for missed annotations or incomplete coverage.")

        if core_metrics.get("weighted_f1", 0) < self.config["min_f1_threshold"]:
            recommendations.append(f"F1 score below threshold ({core_metrics.get('weighted_f1', 0):.2f}). Balance precision and recall improvements.")

        # Variance recommendations
        if core_metrics.get("precision_variance", 0) > 0.1:
            recommendations.append("High precision variance detected. Provide additional training for consistency.")

        # Trend recommendations
        if trend_analysis.get("trend_direction") == "declining":
            recommendations.append(f"Accuracy declining over time. Consider retraining or reviewing guidelines.")

        if trend_analysis.get("volatility", 0) > 0.2:
            recommendations.append("High accuracy volatility. Implement quality checkpoints more frequently.")

        # Comparative recommendations
        if comparative_analysis.get("performance_gap", 0) > 0.2:
            top_performer = comparative_analysis.get("top_performer")
            bottom_performer = comparative_analysis.get("bottom_performer")
            if top_performer and bottom_performer:
                recommendations.append(f"Large performance gap between {top_performer[0]} and {bottom_performer[0]}. Consider peer training or workload redistribution.")

        # Domain-specific recommendations
        if "medical_sensitivity" in domain_metrics and domain_metrics["medical_sensitivity"] < 0.9:
            recommendations.append("Medical sensitivity below 90%. Critical for patient safety - review missed cases.")

        if "legal_high_precision_rate" in domain_metrics and domain_metrics["legal_high_precision_rate"] < 0.8:
            recommendations.append("Legal precision needs improvement. False positives can have serious consequences.")

        return recommendations

    def _generate_accuracy_alerts(
        self,
        core_metrics: Dict[str, float],
        domain_metrics: Dict[str, float]
    ) -> List[Dict[str, Any]]:
        """Generate accuracy-related alerts"""
        alerts = []

        # Critical accuracy drop
        if core_metrics.get("weighted_f1", 0) < 0.5:
            alerts.append({
                "type": "critical_accuracy_drop",
                "severity": "critical",
                "message": f"F1 score critically low: {core_metrics.get('weighted_f1', 0):.2f}",
                "action_required": "immediate_review"
            })

        # Medical domain critical alert
        if "medical_sensitivity" in domain_metrics and domain_metrics["medical_sensitivity"] < 0.8:
            alerts.append({
                "type": "medical_sensitivity_critical",
                "severity": "critical",
                "message": f"Medical sensitivity dangerously low: {domain_metrics['medical_sensitivity']:.2f}",
                "action_required": "immediate_medical_review"
            })

        # High variance alert
        if core_metrics.get("precision_variance", 0) > 0.25:
            alerts.append({
                "type": "high_variance",
                "severity": "warning",
                "message": f"High precision variance: {core_metrics.get('precision_variance', 0):.2f}",
                "action_required": "consistency_training"
            })

        return alerts

    def _calculate_overall_accuracy_score(
        self,
        core_metrics: Dict[str, float],
        domain_metrics: Dict[str, float],
        trend_analysis: Dict[str, Any]
    ) -> float:
        """Calculate overall accuracy quality score"""
        if not core_metrics:
            return 0.0

        # Base score from F1
        base_score = core_metrics.get("weighted_f1", 0.0)

        # Adjust for precision/recall balance
        precision = core_metrics.get("weighted_precision", 0.0)
        recall = core_metrics.get("weighted_recall", 0.0)
        if precision > 0 and recall > 0:
            balance_penalty = abs(precision - recall) * 0.1
            base_score = max(0.0, base_score - balance_penalty)

        # Adjust for variance (consistency)
        variance_penalty = core_metrics.get("f1_variance", 0.0) * 0.5
        base_score = max(0.0, base_score - variance_penalty)

        # Adjust for trend
        if trend_analysis.get("trend_direction") == "declining":
            trend_penalty = trend_analysis.get("trend_magnitude", 0.0) * 2
            base_score = max(0.0, base_score - trend_penalty)
        elif trend_analysis.get("trend_direction") == "improving":
            trend_bonus = trend_analysis.get("trend_magnitude", 0.0)
            base_score = min(1.0, base_score + trend_bonus)

        return round(base_score, 4)

    def _calculate_confidence_score(
        self,
        signals: List[QualitySignal],
        core_metrics: Dict[str, float]
    ) -> float:
        """Calculate confidence in the accuracy analysis"""
        confidence_factors = []

        # Sample size factor
        sample_size = len(signals)
        size_confidence = min(1.0, sample_size / 20)  # Full confidence at 20+ samples
        confidence_factors.append(size_confidence)

        # Metric completeness factor
        expected_metrics = ["weighted_precision", "weighted_recall", "weighted_f1"]
        available_metrics = sum(1 for metric in expected_metrics if metric in core_metrics)
        completeness_confidence = available_metrics / len(expected_metrics)
        confidence_factors.append(completeness_confidence)

        # Signal confidence factor (from source confidence scores)
        signal_confidences = [
            s.processed_data.get("confidence", 1.0) for s in signals
        ]
        avg_signal_confidence = statistics.mean(signal_confidences) if signal_confidences else 0.5
        confidence_factors.append(avg_signal_confidence)

        # Agent's own confidence
        confidence_factors.append(self.confidence_level)

        # Calculate weighted average
        weights = [0.3, 0.2, 0.3, 0.2]  # Sample size, completeness, signal quality, agent confidence
        confidence_score = sum(w * c for w, c in zip(weights, confidence_factors))

        return round(confidence_score, 4)

    def _create_empty_insight(self, signals: List[QualitySignal]) -> QualityInsight:
        """Create insight when no relevant signals are found"""
        insight = self._create_insight_template(signals)
        insight.quality_score = 0.0
        insight.confidence_score = 0.0
        insight.findings = {"error": "no_accuracy_signals"}
        insight.recommendations = ["Ensure accuracy signals are being generated and collected"]
        return insight


# Singleton instance
accuracy_analysis_agent = AccuracyAnalysisAgentForAnnotationQuality()
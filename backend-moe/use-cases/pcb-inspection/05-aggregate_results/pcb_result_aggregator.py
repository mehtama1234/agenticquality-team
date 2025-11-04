"""
🔧 PCB Result Aggregator
Aggregates multiple inspection results for consensus and quality improvement
"""

import numpy as np
from datetime import datetime
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass
from enum import Enum

from ..config import (
    CRITICAL_DEFECTS, MAJOR_DEFECTS, MINOR_DEFECTS,
    QUALITY_CONFIG, PERFORMANCE_TARGETS
)

@dataclass
class InspectionResult:
    """Individual inspection result"""
    source_id: str  # Annotator or AI ID
    source_type: str  # "human" or "ai"
    confidence: float
    defects: List[Dict]
    measurements: Dict
    processing_time: float
    timestamp: datetime

@dataclass
class AggregatedResult:
    """Aggregated consensus result"""
    board_id: str
    final_defects: List[Dict]
    final_measurements: Dict
    confidence_score: float
    consensus_level: str  # "unanimous", "majority", "split", "conflict"
    sources_used: List[str]
    aggregation_method: str
    requires_review: bool
    robot_actions: List[Dict]

class ConsensusMethod(Enum):
    UNION = "union"  # Include all detections (maximize recall)
    INTERSECTION = "intersection"  # Only agreed detections (maximize precision)
    WEIGHTED_VOTE = "weighted_vote"  # Weight by source performance
    CRITICAL_PRIORITY = "critical_priority"  # Prioritize critical defects

class PCBResultAggregator:
    """
    Aggregates multiple PCB inspection results for consensus

    Strategies:
    - Critical defects: Union approach (can't miss)
    - Measurements: Weighted average by precision
    - Major defects: Majority vote
    - Minor defects: Intersection (reduce false positives)
    """

    def __init__(self):
        self.quality_config = QUALITY_CONFIG
        self.performance_targets = PERFORMANCE_TARGETS
        self.source_weights = {}  # Track source reliability

    def aggregate_results(self, results: List[InspectionResult],
                         board_metadata: Dict,
                         production_priority: str = "standard") -> AggregatedResult:
        """
        Aggregate multiple inspection results

        Args:
            results: List of individual inspection results
            board_metadata: PCB design information
            production_priority: "urgent", "standard", "quality_critical"

        Returns:
            AggregatedResult with consensus findings
        """
        # Select aggregation strategy based on priority
        if production_priority == "urgent":
            # Fast aggregation - trust AI more
            method = ConsensusMethod.WEIGHTED_VOTE
        elif production_priority == "quality_critical":
            # Conservative aggregation - require consensus
            method = ConsensusMethod.CRITICAL_PRIORITY
        else:
            method = ConsensusMethod.WEIGHTED_VOTE

        # Aggregate defects by severity
        critical_defects = self._aggregate_critical_defects(results)
        major_defects = self._aggregate_major_defects(results, method)
        minor_defects = self._aggregate_minor_defects(results)

        # Combine all defects
        final_defects = critical_defects + major_defects + minor_defects

        # Aggregate measurements
        final_measurements = self._aggregate_measurements(results)

        # Determine consensus level
        consensus_level = self._determine_consensus_level(results, final_defects)

        # Calculate confidence
        confidence_score = self._calculate_confidence(results, consensus_level)

        # Determine if review needed
        requires_review = self._requires_review(
            final_defects, consensus_level, confidence_score
        )

        # Plan robot actions
        robot_actions = self._plan_robot_actions(final_defects, board_metadata)

        return AggregatedResult(
            board_id=board_metadata.get("board_id", "unknown"),
            final_defects=final_defects,
            final_measurements=final_measurements,
            confidence_score=confidence_score,
            consensus_level=consensus_level,
            sources_used=[r.source_id for r in results],
            aggregation_method=method.value,
            requires_review=requires_review,
            robot_actions=robot_actions
        )

    def _aggregate_critical_defects(self, results: List[InspectionResult]) -> List[Dict]:
        """
        Aggregate critical defects using union approach (maximum recall)
        """
        all_critical = []
        defect_map = {}  # Track same defect from multiple sources

        for result in results:
            for defect in result.defects:
                if defect.get("type") in CRITICAL_DEFECTS or defect.get("severity") == "critical":
                    # Check if we've seen this defect before
                    defect_key = self._get_defect_key(defect)

                    if defect_key not in defect_map:
                        defect_map[defect_key] = {
                            "defect": defect.copy(),
                            "sources": [result.source_id],
                            "confidences": [result.confidence]
                        }
                    else:
                        defect_map[defect_key]["sources"].append(result.source_id)
                        defect_map[defect_key]["confidences"].append(result.confidence)

        # Process each unique defect
        for defect_key, defect_data in defect_map.items():
            final_defect = defect_data["defect"]

            # Add aggregation metadata
            final_defect["detected_by"] = defect_data["sources"]
            final_defect["detection_confidence"] = np.mean(defect_data["confidences"])

            # For critical, even single detection counts
            final_defect["aggregation_method"] = "union_critical"

            all_critical.append(final_defect)

        return all_critical

    def _aggregate_major_defects(self, results: List[InspectionResult],
                                method: ConsensusMethod) -> List[Dict]:
        """
        Aggregate major defects using specified method
        """
        defect_map = {}

        for result in results:
            for defect in result.defects:
                if defect.get("severity") == "major" or defect.get("type") in MAJOR_DEFECTS:
                    defect_key = self._get_defect_key(defect)

                    if defect_key not in defect_map:
                        defect_map[defect_key] = {
                            "defect": defect.copy(),
                            "sources": [],
                            "weights": []
                        }

                    # Get source weight based on performance
                    weight = self._get_source_weight(result.source_id, result.source_type)
                    defect_map[defect_key]["sources"].append(result.source_id)
                    defect_map[defect_key]["weights"].append(weight)

        # Apply aggregation method
        final_major = []

        for defect_key, defect_data in defect_map.items():
            if method == ConsensusMethod.WEIGHTED_VOTE:
                # Include if weighted vote > 0.5
                total_weight = sum(defect_data["weights"])
                if total_weight >= 0.5:
                    defect = defect_data["defect"]
                    defect["detected_by"] = defect_data["sources"]
                    defect["vote_weight"] = total_weight
                    defect["aggregation_method"] = "weighted_vote"
                    final_major.append(defect)

            elif method == ConsensusMethod.INTERSECTION:
                # Require multiple sources
                if len(defect_data["sources"]) >= 2:
                    defect = defect_data["defect"]
                    defect["detected_by"] = defect_data["sources"]
                    defect["aggregation_method"] = "intersection"
                    final_major.append(defect)

            else:  # UNION or CRITICAL_PRIORITY
                # Include all major defects
                defect = defect_data["defect"]
                defect["detected_by"] = defect_data["sources"]
                defect["aggregation_method"] = method.value
                final_major.append(defect)

        return final_major

    def _aggregate_minor_defects(self, results: List[InspectionResult]) -> List[Dict]:
        """
        Aggregate minor defects conservatively (reduce false positives)
        """
        defect_map = {}

        for result in results:
            for defect in result.defects:
                if defect.get("severity") == "minor" or defect.get("type") in MINOR_DEFECTS:
                    defect_key = self._get_defect_key(defect)

                    if defect_key not in defect_map:
                        defect_map[defect_key] = {
                            "defect": defect.copy(),
                            "sources": []
                        }

                    defect_map[defect_key]["sources"].append(result.source_id)

        # Only include minor defects detected by multiple sources
        final_minor = []

        for defect_key, defect_data in defect_map.items():
            if len(defect_data["sources"]) >= 2:  # Require agreement
                defect = defect_data["defect"]
                defect["detected_by"] = defect_data["sources"]
                defect["aggregation_method"] = "consensus_required"
                final_minor.append(defect)

        return final_minor

    def _aggregate_measurements(self, results: List[InspectionResult]) -> Dict:
        """
        Aggregate 3D measurements using weighted average
        """
        measurement_map = {}

        for result in results:
            for joint_id, measurement in result.measurements.items():
                if joint_id not in measurement_map:
                    measurement_map[joint_id] = {
                        "values": [],
                        "weights": [],
                        "sources": []
                    }

                # Weight by source precision
                weight = self._get_measurement_weight(result.source_id, result.source_type)

                measurement_map[joint_id]["values"].append(measurement)
                measurement_map[joint_id]["weights"].append(weight)
                measurement_map[joint_id]["sources"].append(result.source_id)

        # Calculate weighted averages
        final_measurements = {}

        for joint_id, data in measurement_map.items():
            if len(data["values"]) == 1:
                # Single measurement - use as is
                final_measurements[joint_id] = data["values"][0].copy()
                final_measurements[joint_id]["single_source"] = True

            else:
                # Multiple measurements - weighted average
                aggregated = {}

                # Average numeric values
                for key in ["volume_mm3", "height_mm"]:
                    if key in data["values"][0]:
                        values = [m[key] for m in data["values"] if key in m]
                        weights = data["weights"][:len(values)]

                        weighted_avg = np.average(values, weights=weights)
                        std_dev = np.std(values)

                        aggregated[key] = weighted_avg
                        aggregated[f"{key}_std"] = std_dev

                        # Flag high disagreement
                        if std_dev > weighted_avg * 0.2:  # >20% variation
                            aggregated[f"{key}_high_disagreement"] = True

                aggregated["sources"] = data["sources"]
                aggregated["aggregation_method"] = "weighted_average"

                final_measurements[joint_id] = aggregated

        return final_measurements

    def _get_defect_key(self, defect: Dict) -> str:
        """Generate unique key for defect matching"""
        # Key based on type and approximate location
        defect_type = defect.get("type", "unknown")
        location = defect.get("location", {})
        x = round(location.get("x", 0) / 5) * 5  # Round to 5mm grid
        y = round(location.get("y", 0) / 5) * 5

        return f"{defect_type}_{x}_{y}"

    def _get_source_weight(self, source_id: str, source_type: str) -> float:
        """Get weight for source based on historical performance"""
        if source_id in self.source_weights:
            return self.source_weights[source_id]

        # Default weights
        if source_type == "human":
            return 1.0  # Full weight for human
        else:  # AI
            return 0.7  # Slightly lower for AI

    def _get_measurement_weight(self, source_id: str, source_type: str) -> float:
        """Get weight for measurement based on precision history"""
        # Could look up historical precision
        # For now, use defaults
        if source_type == "human":
            return 1.0
        else:
            return 0.8  # AI slightly less precise on measurements

    def _determine_consensus_level(self, results: List[InspectionResult],
                                  final_defects: List[Dict]) -> str:
        """Determine level of consensus among sources"""
        if len(results) == 1:
            return "single_source"

        # Check agreement on critical defects
        critical_defects = [d for d in final_defects
                           if d.get("severity") == "critical"]

        if critical_defects:
            # Check if all sources agree on critical
            for defect in critical_defects:
                if len(defect.get("detected_by", [])) < len(results):
                    return "split"  # Not all sources found critical

        # Calculate overall agreement
        total_defects = len(final_defects)
        unanimous_defects = sum(1 for d in final_defects
                               if len(d.get("detected_by", [])) == len(results))

        if unanimous_defects == total_defects:
            return "unanimous"
        elif unanimous_defects >= total_defects * 0.7:
            return "majority"
        elif unanimous_defects >= total_defects * 0.4:
            return "split"
        else:
            return "conflict"

    def _calculate_confidence(self, results: List[InspectionResult],
                            consensus_level: str) -> float:
        """Calculate overall confidence score"""
        # Base confidence from sources
        base_confidence = np.mean([r.confidence for r in results])

        # Adjust for consensus level
        consensus_multipliers = {
            "unanimous": 1.1,
            "majority": 1.0,
            "split": 0.9,
            "conflict": 0.7,
            "single_source": 0.8
        }

        adjusted_confidence = base_confidence * consensus_multipliers.get(consensus_level, 1.0)

        return min(0.99, adjusted_confidence)  # Cap at 99%

    def _requires_review(self, defects: List[Dict], consensus_level: str,
                        confidence: float) -> bool:
        """Determine if manual review is required"""
        # Always review critical defects with low consensus
        critical_defects = [d for d in defects if d.get("severity") == "critical"]

        if critical_defects and consensus_level in ["split", "conflict"]:
            return True

        # Review if confidence below threshold
        if confidence < 0.85:
            return True

        # Review if high disagreement in measurements
        high_disagreement = any(
            d.get("high_disagreement", False) for d in defects
        )
        if high_disagreement:
            return True

        return False

    def _plan_robot_actions(self, defects: List[Dict],
                           board_metadata: Dict) -> List[Dict]:
        """Plan robot rework actions based on defects"""
        actions = []

        for defect in defects:
            if defect.get("severity") in ["critical", "major"]:
                action = self._get_rework_action(defect, board_metadata)
                if action:
                    actions.append(action)

        # Sort actions by priority
        actions.sort(key=lambda a: a.get("priority", 999))

        return actions

    def _get_rework_action(self, defect: Dict, board_metadata: Dict) -> Optional[Dict]:
        """Generate rework action for defect"""
        defect_type = defect.get("type")
        location = defect.get("location", {})

        if defect_type == "missing_component":
            return {
                "action_type": "place_component",
                "component_ref": defect.get("component_ref"),
                "location": location,
                "priority": 1,  # Highest priority
                "estimated_time_seconds": 30,
                "tools_required": ["pick_place_head", "component_feeder"]
            }

        elif defect_type in ["solder_bridge", "solder_bridge_power"]:
            return {
                "action_type": "remove_solder",
                "location": location,
                "method": "solder_wick",
                "priority": 2 if "power" in defect_type else 3,
                "estimated_time_seconds": 45,
                "tools_required": ["solder_wick", "flux", "iron"]
            }

        elif defect_type == "insufficient_solder":
            return {
                "action_type": "add_solder",
                "location": location,
                "volume_needed_mm3": defect.get("volume_deficit", 0.2),
                "priority": 4,
                "estimated_time_seconds": 40,
                "tools_required": ["solder_paste", "reflow"]
            }

        elif defect_type == "wrong_component":
            return {
                "action_type": "replace_component",
                "component_ref": defect.get("component_ref"),
                "location": location,
                "priority": 2,
                "estimated_time_seconds": 90,
                "tools_required": ["vacuum_pen", "pick_place_head", "component_feeder"]
            }

        # Some defects can't be fixed by robot
        return None

    def update_source_weights(self, source_id: str, performance_data: Dict):
        """Update source reliability weights based on performance"""
        # Calculate weight from performance metrics
        recall = performance_data.get("recall", 0.9)
        precision = performance_data.get("precision", 0.9)
        robot_success = performance_data.get("robot_rework_success", 0.85)

        # Weighted combination
        weight = (recall * 0.4 + precision * 0.3 + robot_success * 0.3)

        self.source_weights[source_id] = weight

def create_aggregation_example():
    """Example PCB result aggregation"""
    aggregator = PCBResultAggregator()

    # Multiple inspection results
    results = [
        InspectionResult(
            source_id="pcb_001",
            source_type="human",
            confidence=0.95,
            defects=[
                {"type": "missing_component", "severity": "critical",
                 "location": {"x": 50, "y": 75}, "component_ref": "U1"},
                {"type": "solder_bridge", "severity": "major",
                 "location": {"x": 100, "y": 100}, "nets": ["SIG1", "SIG2"]},
                {"type": "scratch", "severity": "minor",
                 "location": {"x": 150, "y": 50}, "size_mm": 1.5}
            ],
            measurements={
                "J1": {"volume_mm3": 0.45, "height_mm": 0.28},
                "J2": {"volume_mm3": 0.42, "height_mm": 0.26}
            },
            processing_time=75,
            timestamp=datetime.now()
        ),
        InspectionResult(
            source_id="pcb_ai_v2",
            source_type="ai",
            confidence=0.92,
            defects=[
                {"type": "missing_component", "severity": "critical",
                 "location": {"x": 51, "y": 74}, "component_ref": "U1"},
                {"type": "cold_solder_joint", "severity": "major",
                 "location": {"x": 200, "y": 150}},
                {"type": "scratch", "severity": "minor",
                 "location": {"x": 151, "y": 51}, "size_mm": 1.4}
            ],
            measurements={
                "J1": {"volume_mm3": 0.47, "height_mm": 0.29},
                "J2": {"volume_mm3": 0.41, "height_mm": 0.25}
            },
            processing_time=12,
            timestamp=datetime.now()
        )
    ]

    # Board metadata
    board_metadata = {
        "board_id": "PCB_2024_001",
        "board_type": "smartphone_mainboard",
        "component_count": 285
    }

    # Aggregate results
    aggregated = aggregator.aggregate_results(
        results,
        board_metadata,
        production_priority="standard"
    )

    print("Aggregation Result:")
    print(f"  Board ID: {aggregated.board_id}")
    print(f"  Consensus Level: {aggregated.consensus_level}")
    print(f"  Confidence: {aggregated.confidence_score:.2%}")
    print(f"  Requires Review: {aggregated.requires_review}")

    print(f"\n  Final Defects ({len(aggregated.final_defects)}):")
    for defect in aggregated.final_defects:
        print(f"    - {defect['type']} ({defect['severity']})")
        print(f"      Detected by: {defect.get('detected_by', [])}")

    print(f"\n  Robot Actions ({len(aggregated.robot_actions)}):")
    for action in aggregated.robot_actions:
        print(f"    - {action['action_type']} at {action.get('location', {})}")
        print(f"      Priority: {action['priority']}, Time: {action['estimated_time_seconds']}s")

if __name__ == "__main__":
    create_aggregation_example()
"""
🔧 PCB Golden Dataset Manager
Manages golden dataset for PCB inspection validation and continuous learning
"""

import json
import random
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass, asdict
import numpy as np

from ..config import (
    CRITICAL_DEFECTS, MAJOR_DEFECTS, MINOR_DEFECTS,
    COMPONENT_TYPES, VALIDATION_CONFIG, PERFORMANCE_TARGETS
)

@dataclass
class GoldenPCBSample:
    """Golden standard PCB inspection sample"""
    sample_id: str
    board_type: str
    image_paths: Dict[str, str]  # {"top": path, "angled_45": path, "side": path}
    ground_truth: Dict
    metadata: Dict
    difficulty_level: str  # "easy", "medium", "hard", "expert"
    test_criteria: Dict
    created_date: datetime
    last_validated: datetime
    validation_count: int

class PCBGoldenDatasetManager:
    """
    Manages golden dataset for PCB inspection quality assurance

    Responsibilities:
    - Maintain verified PCB samples with ground truth
    - Test annotator competency
    - Track performance over time
    - Identify training needs
    - Support continuous improvement
    """

    def __init__(self):
        self.validation_config = VALIDATION_CONFIG
        self.golden_dataset = self._initialize_golden_dataset()
        self.performance_history = {}
        self.calibration_schedule = self._initialize_calibration_schedule()

    def _initialize_golden_dataset(self) -> Dict:
        """Initialize golden dataset structure"""
        return {
            "board_types": {
                "smartphone_mainboard": self._create_smartphone_samples(),
                "automotive_controller": self._create_automotive_samples(),
                "iot_sensor_board": self._create_iot_samples(),
                "power_supply": self._create_power_supply_samples(),
                "high_speed_digital": self._create_high_speed_samples()
            },
            "defect_categories": {
                "critical": self._create_critical_defect_samples(),
                "major": self._create_major_defect_samples(),
                "minor": self._create_minor_defect_samples(),
                "edge_cases": self._create_edge_case_samples()
            },
            "component_types": {
                "BGA": self._create_bga_samples(),
                "QFN": self._create_qfn_samples(),
                "fine_pitch": self._create_fine_pitch_samples()
            }
        }

    def _create_smartphone_samples(self) -> List[GoldenPCBSample]:
        """Create golden samples for smartphone mainboards"""
        samples = []

        # Perfect board (baseline)
        samples.append(GoldenPCBSample(
            sample_id="GOLD_PHONE_001",
            board_type="smartphone_mainboard",
            image_paths={
                "top": "/golden/phone/001_top.jpg",
                "angled_45": "/golden/phone/001_angle.jpg",
                "side": "/golden/phone/001_side.jpg"
            },
            ground_truth={
                "defects": [],
                "components": [
                    {"ref": "U1", "type": "BGA", "placed": True, "orientation": 0},
                    {"ref": "U2", "type": "QFN", "placed": True, "orientation": 0},
                    # ... more components
                ],
                "measurements": {
                    "solder_joints": [
                        {"id": "J1", "volume_mm3": 0.45, "height_mm": 0.28},
                        # ... more joints
                    ]
                }
            },
            metadata={
                "component_count": 285,
                "has_bga": True,
                "has_fine_pitch": True,
                "production_date": "2024-01-10"
            },
            difficulty_level="medium",
            test_criteria={
                "detection_recall_required": 1.00,  # Must find all components
                "false_positive_allowed": 0,  # No defects should be found
                "measurement_precision_mm": 0.05
            },
            created_date=datetime(2024, 1, 10),
            last_validated=datetime.now(),
            validation_count=0
        ))

        # Missing component (critical defect)
        samples.append(GoldenPCBSample(
            sample_id="GOLD_PHONE_002",
            board_type="smartphone_mainboard",
            image_paths={
                "top": "/golden/phone/002_top.jpg",
                "angled_45": "/golden/phone/002_angle.jpg",
                "side": "/golden/phone/002_side.jpg"
            },
            ground_truth={
                "defects": [
                    {
                        "type": "missing_component",
                        "severity": "critical",
                        "component_ref": "U3",
                        "location": {"x": 45.2, "y": 78.5}
                    }
                ],
                "components": [
                    {"ref": "U1", "type": "BGA", "placed": True},
                    {"ref": "U2", "type": "QFN", "placed": True},
                    {"ref": "U3", "type": "IC", "placed": False},  # Missing
                ],
                "measurements": {}
            },
            metadata={
                "component_count": 285,
                "defect_injected": True,
                "defect_type": "missing_component"
            },
            difficulty_level="easy",
            test_criteria={
                "critical_defect_recall": 1.00,  # Must find missing component
                "severity_classification_accuracy": 1.00
            },
            created_date=datetime(2024, 1, 10),
            last_validated=datetime.now(),
            validation_count=0
        ))

        # Add more samples...
        return samples

    def _create_critical_defect_samples(self) -> List[GoldenPCBSample]:
        """Create samples with critical defects"""
        samples = []

        # Reversed polarity
        samples.append(self._create_defect_sample(
            sample_id="GOLD_CRIT_001",
            defect_type="reversed_polarity",
            severity="critical",
            component_type="electrolytic_capacitor"
        ))

        # Solder bridge on power
        samples.append(self._create_defect_sample(
            sample_id="GOLD_CRIT_002",
            defect_type="solder_bridge_power",
            severity="critical",
            nets=["VCC", "GND"]
        ))

        # Add all critical defect types
        for idx, defect_type in enumerate(CRITICAL_DEFECTS, start=3):
            if defect_type not in ["reversed_polarity", "solder_bridge_power"]:
                samples.append(self._create_defect_sample(
                    sample_id=f"GOLD_CRIT_{idx:03d}",
                    defect_type=defect_type,
                    severity="critical"
                ))

        return samples

    def _create_defect_sample(self, sample_id: str, defect_type: str,
                             severity: str, **kwargs) -> GoldenPCBSample:
        """Helper to create defect samples"""
        return GoldenPCBSample(
            sample_id=sample_id,
            board_type="test_board",
            image_paths={
                "top": f"/golden/defects/{sample_id}_top.jpg",
                "angled_45": f"/golden/defects/{sample_id}_angle.jpg",
                "side": f"/golden/defects/{sample_id}_side.jpg"
            },
            ground_truth={
                "defects": [
                    {
                        "type": defect_type,
                        "severity": severity,
                        "location": {"x": 50, "y": 50},
                        **kwargs
                    }
                ],
                "components": [],
                "measurements": {}
            },
            metadata={
                "defect_type": defect_type,
                "defect_severity": severity,
                "synthetic": True
            },
            difficulty_level="medium",
            test_criteria={
                f"{severity}_defect_recall": 1.00,
                "severity_classification_accuracy": 1.00
            },
            created_date=datetime.now(),
            last_validated=datetime.now(),
            validation_count=0
        )

    def _create_bga_samples(self) -> List[GoldenPCBSample]:
        """Create BGA-specific test samples"""
        samples = []

        # BGA with good joints
        samples.append(GoldenPCBSample(
            sample_id="GOLD_BGA_001",
            board_type="bga_test",
            image_paths={
                "top": "/golden/bga/001_top.jpg",
                "angled_45": "/golden/bga/001_angle.jpg",
                "side": "/golden/bga/001_side.jpg",
                "xray": "/golden/bga/001_xray.jpg"  # X-ray for BGA
            },
            ground_truth={
                "defects": [],
                "components": [
                    {
                        "ref": "U1",
                        "type": "BGA",
                        "ball_count": 256,
                        "pitch_mm": 0.8,
                        "placed": True,
                        "solder_quality": "good"
                    }
                ],
                "measurements": {
                    "ball_heights": [0.35] * 256,  # All balls good height
                    "void_percentage": [2.0] * 256  # Low void percentage
                }
            },
            metadata={
                "requires_xray": True,
                "requires_3d": True
            },
            difficulty_level="hard",
            test_criteria={
                "bga_inspection_accuracy": 0.98,
                "3d_measurement_precision_mm": 0.03
            },
            created_date=datetime.now(),
            last_validated=datetime.now(),
            validation_count=0
        ))

        # BGA with defects
        samples.append(self._create_bga_defect_sample(
            sample_id="GOLD_BGA_002",
            defect="head_in_pillow",
            severity="critical"
        ))

        return samples

    def _create_bga_defect_sample(self, sample_id: str, defect: str,
                                 severity: str) -> GoldenPCBSample:
        """Create BGA defect sample"""
        return GoldenPCBSample(
            sample_id=sample_id,
            board_type="bga_test",
            image_paths={
                "top": f"/golden/bga/{sample_id}_top.jpg",
                "angled_45": f"/golden/bga/{sample_id}_angle.jpg",
                "side": f"/golden/bga/{sample_id}_side.jpg",
                "xray": f"/golden/bga/{sample_id}_xray.jpg"
            },
            ground_truth={
                "defects": [
                    {
                        "type": defect,
                        "severity": severity,
                        "component_ref": "U1",
                        "ball_numbers": [45, 46, 78]  # Specific balls affected
                    }
                ],
                "components": [
                    {"ref": "U1", "type": "BGA", "ball_count": 256}
                ],
                "measurements": {}
            },
            metadata={
                "bga_defect_type": defect,
                "requires_xray": True
            },
            difficulty_level="expert",
            test_criteria={
                "bga_defect_detection": 1.00,
                "ball_level_accuracy": 0.95
            },
            created_date=datetime.now(),
            last_validated=datetime.now(),
            validation_count=0
        )

    def test_annotator(self, annotator_id: str,
                       test_type: str = "comprehensive") -> Dict:
        """
        Test annotator on golden dataset

        Args:
            annotator_id: Annotator to test
            test_type: "quick", "standard", "comprehensive", "certification"

        Returns:
            Test results with performance metrics
        """
        test_samples = self._select_test_samples(test_type)
        results = {
            "annotator_id": annotator_id,
            "test_type": test_type,
            "test_date": datetime.now(),
            "samples_tested": len(test_samples),
            "performance_by_category": {},
            "overall_score": 0.0,
            "passed": False,
            "certification_status": {}
        }

        # Test each category
        for category, samples in test_samples.items():
            category_results = self._test_category(annotator_id, category, samples)
            results["performance_by_category"][category] = category_results

        # Calculate overall score
        results["overall_score"] = self._calculate_overall_score(
            results["performance_by_category"]
        )

        # Determine pass/fail
        results["passed"] = self._determine_pass_fail(results, test_type)

        # Update certification status
        results["certification_status"] = self._update_certification(
            annotator_id, results
        )

        # Store performance history
        self._store_performance(annotator_id, results)

        return results

    def _select_test_samples(self, test_type: str) -> Dict[str, List[GoldenPCBSample]]:
        """Select appropriate test samples based on test type"""
        if test_type == "quick":
            # 5 samples, basic defects
            return {
                "critical": random.sample(
                    self.golden_dataset["defect_categories"]["critical"], 2
                ),
                "major": random.sample(
                    self.golden_dataset["defect_categories"]["major"], 2
                ),
                "perfect": random.sample(
                    [s for s in self.golden_dataset["board_types"]["smartphone_mainboard"]
                     if not s.ground_truth["defects"]], 1
                )
            }

        elif test_type == "standard":
            # 15 samples, mix of difficulties
            samples = {}
            for category in ["critical", "major", "minor"]:
                samples[category] = random.sample(
                    self.golden_dataset["defect_categories"][category], 3
                )
            samples["component_types"] = []
            for comp_type in ["BGA", "QFN"]:
                if comp_type in self.golden_dataset["component_types"]:
                    samples["component_types"].extend(
                        random.sample(self.golden_dataset["component_types"][comp_type], 2)
                    )
            return samples

        elif test_type == "comprehensive":
            # 50+ samples, all categories
            samples = {}
            for category, category_samples in self.golden_dataset["defect_categories"].items():
                samples[category] = random.sample(
                    category_samples,
                    min(10, len(category_samples))
                )
            for board_type, board_samples in self.golden_dataset["board_types"].items():
                samples[board_type] = random.sample(
                    board_samples,
                    min(5, len(board_samples))
                )
            return samples

        else:  # certification
            # All critical samples + selection from other categories
            return {
                "critical": self.golden_dataset["defect_categories"]["critical"],
                "major": self.golden_dataset["defect_categories"]["major"],
                "bga": self.golden_dataset["component_types"].get("BGA", []),
                "edge_cases": self.golden_dataset["defect_categories"]["edge_cases"]
            }

    def _test_category(self, annotator_id: str, category: str,
                      samples: List[GoldenPCBSample]) -> Dict:
        """Test annotator on specific category"""
        results = {
            "category": category,
            "samples_tested": len(samples),
            "correct": 0,
            "errors": [],
            "metrics": {}
        }

        for sample in samples:
            # Simulate annotation (in production, would call actual annotation)
            annotation = self._simulate_annotation(annotator_id, sample)

            # Compare with ground truth
            comparison = self._compare_with_ground_truth(annotation, sample.ground_truth)

            # Check against test criteria
            criteria_met = self._check_test_criteria(comparison, sample.test_criteria)

            if criteria_met["all_passed"]:
                results["correct"] += 1
            else:
                results["errors"].append({
                    "sample_id": sample.sample_id,
                    "failed_criteria": criteria_met["failed"],
                    "details": comparison
                })

        # Calculate metrics
        results["metrics"]["accuracy"] = results["correct"] / len(samples)

        if category == "critical":
            results["metrics"]["critical_recall"] = self._calculate_critical_recall(results)
        elif category == "bga":
            results["metrics"]["bga_accuracy"] = results["metrics"]["accuracy"]

        return results

    def _compare_with_ground_truth(self, annotation: Dict,
                                  ground_truth: Dict) -> Dict:
        """Compare annotation with ground truth"""
        comparison = {
            "defects": {
                "true_positives": 0,
                "false_positives": 0,
                "false_negatives": 0,
                "severity_correct": 0
            },
            "components": {
                "correctly_identified": 0,
                "missed": 0,
                "false_detections": 0
            },
            "measurements": {
                "mean_error_mm": 0.0,
                "within_tolerance": 0
            }
        }

        # Compare defects
        gt_defects = ground_truth.get("defects", [])
        ann_defects = annotation.get("defects", [])

        for gt_defect in gt_defects:
            found = False
            for ann_defect in ann_defects:
                if self._defects_match(gt_defect, ann_defect):
                    found = True
                    comparison["defects"]["true_positives"] += 1
                    if gt_defect["severity"] == ann_defect.get("severity"):
                        comparison["defects"]["severity_correct"] += 1
                    break
            if not found:
                comparison["defects"]["false_negatives"] += 1

        comparison["defects"]["false_positives"] = len(ann_defects) - comparison["defects"]["true_positives"]

        return comparison

    def _defects_match(self, defect1: Dict, defect2: Dict) -> bool:
        """Check if two defects match"""
        if defect1.get("type") != defect2.get("type"):
            return False

        # Check location proximity
        loc1 = defect1.get("location", {})
        loc2 = defect2.get("location", {})
        distance = np.sqrt(
            (loc1.get("x", 0) - loc2.get("x", 0))**2 +
            (loc1.get("y", 0) - loc2.get("y", 0))**2
        )

        return distance < 5  # Within 5mm

    def _check_test_criteria(self, comparison: Dict, criteria: Dict) -> Dict:
        """Check if test criteria are met"""
        results = {
            "all_passed": True,
            "failed": []
        }

        # Check each criterion
        for criterion, threshold in criteria.items():
            if "recall" in criterion:
                # Calculate recall
                tp = comparison["defects"]["true_positives"]
                fn = comparison["defects"]["false_negatives"]
                recall = tp / (tp + fn) if (tp + fn) > 0 else 0

                if recall < threshold:
                    results["all_passed"] = False
                    results["failed"].append(f"{criterion}: {recall:.2f} < {threshold}")

            elif "precision" in criterion:
                # Calculate precision
                tp = comparison["defects"]["true_positives"]
                fp = comparison["defects"]["false_positives"]
                precision = tp / (tp + fp) if (tp + fp) > 0 else 1.0

                if precision < threshold:
                    results["all_passed"] = False
                    results["failed"].append(f"{criterion}: {precision:.2f} < {threshold}")

        return results

    def _calculate_overall_score(self, category_results: Dict) -> float:
        """Calculate overall test score"""
        total_score = 0.0
        total_weight = 0.0

        # Weight different categories
        weights = {
            "critical": 0.40,
            "major": 0.25,
            "minor": 0.10,
            "bga": 0.15,
            "perfect": 0.10
        }

        for category, results in category_results.items():
            weight = weights.get(category, 0.05)
            score = results["metrics"].get("accuracy", 0)
            total_score += score * weight
            total_weight += weight

        return total_score / total_weight if total_weight > 0 else 0

    def _determine_pass_fail(self, results: Dict, test_type: str) -> bool:
        """Determine if annotator passed the test"""
        score = results["overall_score"]

        # Pass thresholds by test type
        thresholds = {
            "quick": 0.90,
            "standard": 0.93,
            "comprehensive": 0.95,
            "certification": 0.97
        }

        # Check critical defect performance
        critical_results = results["performance_by_category"].get("critical", {})
        critical_accuracy = critical_results.get("metrics", {}).get("accuracy", 0)

        # Must pass both overall and critical
        return score >= thresholds[test_type] and critical_accuracy >= 0.995

    def _update_certification(self, annotator_id: str, results: Dict) -> Dict:
        """Update annotator certification based on test results"""
        certification = {
            "certified": False,
            "level": "none",
            "specializations": [],
            "expires": None
        }

        if results["passed"]:
            score = results["overall_score"]

            if score >= 0.97:
                certification["level"] = "expert"
                certification["expires"] = datetime.now() + timedelta(days=180)
            elif score >= 0.95:
                certification["level"] = "senior"
                certification["expires"] = datetime.now() + timedelta(days=90)
            elif score >= 0.93:
                certification["level"] = "standard"
                certification["expires"] = datetime.now() + timedelta(days=60)
            else:
                certification["level"] = "junior"
                certification["expires"] = datetime.now() + timedelta(days=30)

            certification["certified"] = True

            # Check specializations
            if results["performance_by_category"].get("bga", {}).get("metrics", {}).get("accuracy", 0) >= 0.95:
                certification["specializations"].append("BGA_specialist")

        return certification

    def _store_performance(self, annotator_id: str, results: Dict):
        """Store performance history for tracking"""
        if annotator_id not in self.performance_history:
            self.performance_history[annotator_id] = []

        self.performance_history[annotator_id].append({
            "date": results["test_date"],
            "score": results["overall_score"],
            "test_type": results["test_type"],
            "passed": results["passed"]
        })

    def _simulate_annotation(self, annotator_id: str,
                           sample: GoldenPCBSample) -> Dict:
        """Simulate annotation for testing (placeholder)"""
        # In production, this would call actual annotation service
        # For testing, return slightly modified ground truth
        annotation = sample.ground_truth.copy()

        # Add some random errors based on difficulty
        if sample.difficulty_level == "hard" and random.random() < 0.1:
            # 10% chance of error on hard samples
            if annotation["defects"]:
                annotation["defects"].pop()  # Miss a defect

        return annotation

    def _calculate_critical_recall(self, results: Dict) -> float:
        """Calculate recall specifically for critical defects"""
        critical_correct = sum(1 for error in results.get("errors", [])
                             if "critical" not in error.get("failed_criteria", []))
        total_critical = results["samples_tested"]

        return critical_correct / total_critical if total_critical > 0 else 0

    def _create_automotive_samples(self) -> List[GoldenPCBSample]:
        """Create automotive controller samples"""
        # Placeholder - would contain actual automotive PCB samples
        return []

    def _create_iot_samples(self) -> List[GoldenPCBSample]:
        """Create IoT sensor board samples"""
        # Placeholder
        return []

    def _create_power_supply_samples(self) -> List[GoldenPCBSample]:
        """Create power supply samples"""
        # Placeholder
        return []

    def _create_high_speed_samples(self) -> List[GoldenPCBSample]:
        """Create high-speed digital samples"""
        # Placeholder
        return []

    def _create_major_defect_samples(self) -> List[GoldenPCBSample]:
        """Create major defect samples"""
        # Placeholder
        return []

    def _create_minor_defect_samples(self) -> List[GoldenPCBSample]:
        """Create minor defect samples"""
        # Placeholder
        return []

    def _create_edge_case_samples(self) -> List[GoldenPCBSample]:
        """Create edge case samples"""
        # Placeholder
        return []

    def _create_qfn_samples(self) -> List[GoldenPCBSample]:
        """Create QFN samples"""
        # Placeholder
        return []

    def _create_fine_pitch_samples(self) -> List[GoldenPCBSample]:
        """Create fine pitch samples"""
        # Placeholder
        return []

    def _initialize_calibration_schedule(self) -> Dict:
        """Initialize calibration schedule"""
        return {
            "camera": {"interval_days": 1, "last_calibration": datetime.now()},
            "3d_sensor": {"interval_days": 7, "last_calibration": datetime.now()},
            "ai_model": {"interval_days": 7, "last_update": datetime.now()}
        }

def create_golden_dataset_example():
    """Example golden dataset usage"""
    manager = PCBGoldenDatasetManager()

    # Test an annotator
    test_results = manager.test_annotator(
        annotator_id="pcb_001",
        test_type="standard"
    )

    print("Golden Dataset Test Results:")
    print(f"  Annotator: {test_results['annotator_id']}")
    print(f"  Test Type: {test_results['test_type']}")
    print(f"  Samples Tested: {test_results['samples_tested']}")
    print(f"  Overall Score: {test_results['overall_score']:.2%}")
    print(f"  Passed: {test_results['passed']}")
    print(f"  Certification Level: {test_results['certification_status']['level']}")

    # Show category performance
    print("\nPerformance by Category:")
    for category, results in test_results["performance_by_category"].items():
        accuracy = results["metrics"].get("accuracy", 0)
        print(f"  {category}: {accuracy:.2%} ({results['correct']}/{results['samples_tested']})")

if __name__ == "__main__":
    create_golden_dataset_example()
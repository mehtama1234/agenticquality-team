"""
🏆 Domain Golden Dataset Template

This template shows how to implement golden dataset management for YOUR domain.
Copy this file and customize it for your domain's specific requirements.

For teams: This is a TEMPLATE - customize the domain-specific logic for your use case.
"""

import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
import sqlite3
import random

# Import shared infrastructure
from backend_moe.validation_loops.validation_base_contracts import (
    BaseGoldenDatasetManager, ValidationResult, create_validation_result
)

@dataclass
class DomainSample:
    """Template for domain-specific samples - customize for your domain"""
    sample_id: str
    input_data: Dict  # Your domain's input format
    expected_output: Dict  # What the correct answer should be
    difficulty: str  # "easy", "medium", "hard"
    domain_metadata: Dict  # Domain-specific information
    created_at: datetime

class DomainGoldenDatasetManager(BaseGoldenDatasetManager):
    """
    Template implementation for domain-specific golden dataset management

    CUSTOMIZE THIS for your domain:
    - Replace 'domain' with your actual domain name
    - Update difficulty categories for your domain
    - Implement domain-specific validation logic
    - Add domain-specific sample quality checks
    """

    def __init__(self, domain_name: str, db_path: str = None):
        self.domain_name = domain_name  # e.g., "security-video", "medical", etc.
        self.db_path = db_path or f"{domain_name}_golden_datasets.db"
        self._init_database()

    def _init_database(self):
        """Set up domain-specific golden dataset database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Domain-specific dataset samples
        cursor.execute(f"""
            CREATE TABLE IF NOT EXISTS {self.domain_name}_golden_samples (
                sample_id TEXT PRIMARY KEY,
                dataset_id TEXT NOT NULL,
                input_data TEXT NOT NULL,
                expected_output TEXT NOT NULL,
                difficulty TEXT NOT NULL,
                domain_metadata TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                INDEX(dataset_id, difficulty)
            )
        """)

        # Domain-specific test results
        cursor.execute(f"""
            CREATE TABLE IF NOT EXISTS {self.domain_name}_test_results (
                result_id TEXT PRIMARY KEY,
                worker_id TEXT NOT NULL,
                dataset_id TEXT NOT NULL,
                sample_id TEXT NOT NULL,
                worker_output TEXT NOT NULL,
                accuracy_score REAL NOT NULL,
                test_timestamp TEXT NOT NULL,
                processing_time_ms INTEGER,
                passed BOOLEAN NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.commit()
        conn.close()

    def create_domain_dataset(self, dataset_name: str, samples: List[Dict]) -> str:
        """
        Create a golden dataset for your domain

        CUSTOMIZE: Update this method for your domain's sample format
        """
        dataset_id = f"{self.domain_name}_{dataset_name}_{int(time.time())}"

        # Validate samples are appropriate for your domain
        validated_samples = []
        for sample in samples:
            if self.validate_sample_quality(sample):
                domain_sample = DomainSample(
                    sample_id=f"{dataset_id}_sample_{len(validated_samples)}",
                    input_data=sample["input_data"],
                    expected_output=sample["expected_output"],
                    difficulty=sample.get("difficulty", "medium"),
                    domain_metadata=sample.get("metadata", {}),
                    created_at=datetime.now()
                )
                validated_samples.append(domain_sample)

        # Store in database
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        for sample in validated_samples:
            cursor.execute(f"""
                INSERT INTO {self.domain_name}_golden_samples
                (sample_id, dataset_id, input_data, expected_output, difficulty, domain_metadata)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                sample.sample_id,
                dataset_id,
                json.dumps(sample.input_data),
                json.dumps(sample.expected_output),
                sample.difficulty,
                json.dumps(sample.domain_metadata)
            ))

        conn.commit()
        conn.close()

        return dataset_id

    def test_worker_against_dataset(self, worker_id: str, dataset_id: str) -> ValidationResult:
        """
        Test a worker against the golden dataset

        CUSTOMIZE: Update this method for your domain's testing logic
        """
        # Get samples from dataset
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute(f"""
            SELECT sample_id, input_data, expected_output, difficulty, domain_metadata
            FROM {self.domain_name}_golden_samples
            WHERE dataset_id = ?
        """, (dataset_id,))

        samples = cursor.fetchall()
        conn.close()

        if not samples:
            return create_validation_result(
                success=False,
                score=0.0,
                details={"error": "No samples found in dataset"},
                validator_id=f"{self.domain_name}_golden_dataset_manager"
            )

        # Test worker on each sample
        test_results = []
        total_score = 0

        for sample_id, input_data_json, expected_output_json, difficulty, metadata_json in samples:
            input_data = json.loads(input_data_json)
            expected_output = json.loads(expected_output_json)

            # CUSTOMIZE: Call your domain's worker here
            worker_result = self._call_domain_worker(worker_id, input_data)

            # CUSTOMIZE: Calculate accuracy for your domain
            accuracy = self._calculate_domain_accuracy(worker_result, expected_output)

            # Store test result
            self._store_test_result(worker_id, dataset_id, sample_id, worker_result, accuracy)

            test_results.append({
                "sample_id": sample_id,
                "difficulty": difficulty,
                "accuracy": accuracy,
                "passed": accuracy >= self._get_domain_pass_threshold(difficulty)
            })

            total_score += accuracy

        # Calculate overall performance
        avg_score = total_score / len(samples)
        passed_count = sum(1 for result in test_results if result["passed"])
        pass_rate = passed_count / len(test_results)

        # Determine if worker passed overall
        overall_pass = pass_rate >= 0.8  # CUSTOMIZE: Set your domain's pass rate

        return create_validation_result(
            success=overall_pass,
            score=avg_score,
            details={
                "total_samples": len(samples),
                "passed_samples": passed_count,
                "pass_rate": pass_rate,
                "difficulty_breakdown": self._analyze_difficulty_performance(test_results),
                "recommendations": self._generate_domain_recommendations(test_results)
            },
            validator_id=f"{self.domain_name}_golden_dataset_manager",
            requires_human_review=not overall_pass
        )

    def get_domain_specific_difficulty_categories(self) -> List[str]:
        """
        Return difficulty categories for your domain

        CUSTOMIZE: Define difficulty levels that make sense for your domain
        """
        # EXAMPLE categories - customize for your domain
        return ["easy", "medium", "hard", "expert"]

        # Examples for different domains:
        # Security video: ["simple_scene", "crowded_scene", "poor_lighting", "multiple_objects"]
        # Medical: ["routine_case", "complex_diagnosis", "rare_condition", "emergency"]
        # Financial: ["standard_transaction", "complex_trading", "fraud_detection", "regulatory_compliance"]

    def validate_sample_quality(self, sample: Dict) -> bool:
        """
        Validate that a sample meets domain quality standards

        CUSTOMIZE: Add domain-specific validation logic
        """
        required_fields = ["input_data", "expected_output"]

        # Check required fields exist
        for field in required_fields:
            if field not in sample:
                return False

        # CUSTOMIZE: Add domain-specific validation
        # Examples:
        # - For video domain: Check video format, duration, resolution
        # - For medical domain: Check patient data completeness, diagnosis codes
        # - For financial domain: Check transaction format, compliance requirements

        input_data = sample["input_data"]
        expected_output = sample["expected_output"]

        # Domain-specific validation logic goes here
        if not self._validate_domain_input_format(input_data):
            return False

        if not self._validate_domain_output_format(expected_output):
            return False

        return True

    def _call_domain_worker(self, worker_id: str, input_data: Dict) -> Dict:
        """
        Call your domain's worker to process the input

        CUSTOMIZE: Integrate with your domain's worker system
        """
        # EXAMPLE implementation - replace with your domain's worker calling logic
        try:
            # This would call your actual domain worker
            # For now, return a mock result
            return {
                "processed": True,
                "output": "mock_worker_output",
                "confidence": 0.85,
                "processing_time_ms": 1500
            }
        except Exception as e:
            return {
                "processed": False,
                "error": str(e),
                "confidence": 0.0,
                "processing_time_ms": 0
            }

    def _calculate_domain_accuracy(self, worker_result: Dict, expected_output: Dict) -> float:
        """
        Calculate accuracy score for your domain

        CUSTOMIZE: Implement domain-specific accuracy calculation
        """
        if not worker_result.get("processed", False):
            return 0.0

        # EXAMPLE accuracy calculation - customize for your domain
        # Examples:
        # - Video domain: IoU of bounding boxes, object detection accuracy
        # - Medical domain: Diagnosis accuracy, treatment recommendation accuracy
        # - Financial domain: Transaction classification accuracy, risk assessment accuracy

        # Simple example - replace with your domain's accuracy logic
        if "output" in worker_result and "expected_result" in expected_output:
            # Simple string matching - replace with domain-specific logic
            if worker_result["output"] == expected_output["expected_result"]:
                return 1.0
            else:
                return 0.5  # Partial credit

        return 0.0

    def _get_domain_pass_threshold(self, difficulty: str) -> float:
        """
        Get pass threshold for different difficulty levels

        CUSTOMIZE: Set thresholds appropriate for your domain
        """
        # EXAMPLE thresholds - customize for your domain
        thresholds = {
            "easy": 0.90,      # 90% accuracy required for easy samples
            "medium": 0.80,    # 80% accuracy required for medium samples
            "hard": 0.70,      # 70% accuracy required for hard samples
            "expert": 0.60     # 60% accuracy required for expert samples
        }

        return thresholds.get(difficulty, 0.80)

    def _validate_domain_input_format(self, input_data: Dict) -> bool:
        """
        Validate input data format for your domain

        CUSTOMIZE: Add domain-specific input validation
        """
        # EXAMPLE validation - customize for your domain
        # Examples:
        # - Video domain: Check for video file path, frame data, timestamps
        # - Medical domain: Check for patient ID, test results, medical history
        # - Financial domain: Check for transaction data, account info, amounts

        return isinstance(input_data, dict) and len(input_data) > 0

    def _validate_domain_output_format(self, expected_output: Dict) -> bool:
        """
        Validate expected output format for your domain

        CUSTOMIZE: Add domain-specific output validation
        """
        # EXAMPLE validation - customize for your domain
        return isinstance(expected_output, dict) and len(expected_output) > 0

    def _store_test_result(self, worker_id: str, dataset_id: str, sample_id: str,
                          worker_result: Dict, accuracy: float):
        """Store test result in database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        result_id = f"result_{worker_id}_{sample_id}_{int(time.time())}"

        cursor.execute(f"""
            INSERT INTO {self.domain_name}_test_results
            (result_id, worker_id, dataset_id, sample_id, worker_output,
             accuracy_score, test_timestamp, processing_time_ms, passed)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            result_id,
            worker_id,
            dataset_id,
            sample_id,
            json.dumps(worker_result),
            accuracy,
            datetime.now().isoformat(),
            worker_result.get("processing_time_ms", 0),
            accuracy >= self._get_domain_pass_threshold("medium")
        ))

        conn.commit()
        conn.close()

    def _analyze_difficulty_performance(self, test_results: List[Dict]) -> Dict:
        """Analyze performance by difficulty level"""
        difficulty_stats = {}

        for result in test_results:
            difficulty = result["difficulty"]
            if difficulty not in difficulty_stats:
                difficulty_stats[difficulty] = {"total": 0, "passed": 0, "avg_accuracy": 0}

            difficulty_stats[difficulty]["total"] += 1
            if result["passed"]:
                difficulty_stats[difficulty]["passed"] += 1
            difficulty_stats[difficulty]["avg_accuracy"] += result["accuracy"]

        # Calculate averages
        for difficulty, stats in difficulty_stats.items():
            if stats["total"] > 0:
                stats["pass_rate"] = stats["passed"] / stats["total"]
                stats["avg_accuracy"] = stats["avg_accuracy"] / stats["total"]

        return difficulty_stats

    def _generate_domain_recommendations(self, test_results: List[Dict]) -> List[str]:
        """
        Generate domain-specific recommendations

        CUSTOMIZE: Add recommendations specific to your domain
        """
        recommendations = []

        # Analyze performance patterns
        total_tests = len(test_results)
        passed_tests = sum(1 for result in test_results if result["passed"])
        pass_rate = passed_tests / total_tests if total_tests > 0 else 0

        if pass_rate < 0.7:
            recommendations.append(f"🎯 Focus on {self.domain_name} fundamentals - pass rate is {pass_rate:.1%}")

        # Add domain-specific recommendations based on performance patterns
        difficulty_breakdown = self._analyze_difficulty_performance(test_results)

        for difficulty, stats in difficulty_breakdown.items():
            if stats["pass_rate"] < 0.6:
                recommendations.append(f"📚 Practice {difficulty} {self.domain_name} scenarios - only {stats['pass_rate']:.1%} passed")

        if not recommendations:
            recommendations.append(f"✅ Strong {self.domain_name} performance across all difficulty levels")

        return recommendations

def create_domain_golden_dataset_example():
    """Example of how to use the domain golden dataset manager"""

    # CUSTOMIZE: Replace with your domain name
    domain_name = "your-domain"

    manager = DomainGoldenDatasetManager(domain_name)

    # CUSTOMIZE: Create samples appropriate for your domain
    sample_data = [
        {
            "input_data": {"task": "sample_task_1", "data": "sample_input"},
            "expected_output": {"result": "expected_result_1"},
            "difficulty": "easy",
            "metadata": {"category": "basic_test"}
        },
        {
            "input_data": {"task": "sample_task_2", "data": "complex_input"},
            "expected_output": {"result": "expected_result_2"},
            "difficulty": "hard",
            "metadata": {"category": "advanced_test"}
        }
    ]

    # Create dataset
    dataset_id = manager.create_domain_dataset("test_dataset_v1", sample_data)
    print(f"Created dataset: {dataset_id}")

    # Test a worker
    worker_id = "test_worker_123"
    result = manager.test_worker_against_dataset(worker_id, dataset_id)

    print(f"Worker test result: {result.success} (score: {result.score:.2f})")
    print(f"Details: {result.details}")

if __name__ == "__main__":
    create_domain_golden_dataset_example()
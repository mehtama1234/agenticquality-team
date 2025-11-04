"""
Domain Result Aggregation Template
==================================

This template shows how to combine and aggregate results from multiple workers
or multiple processing steps in your domain workflow.
"""

from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime
from enum import Enum
import statistics
import json

from ..config import get_domain_config, get_quality_thresholds

class AggregationStrategy(Enum):
    """Different strategies for aggregating results."""
    MAJORITY_VOTE = "majority_vote"          # Use most common result
    WEIGHTED_AVERAGE = "weighted_average"    # Weight by confidence scores
    BEST_CONFIDENCE = "best_confidence"      # Use highest confidence result
    CONSENSUS_BUILDING = "consensus_building" # Build consensus from multiple results
    EXPERT_OVERRIDE = "expert_override"      # Let expert results override others
    CUSTOM_DOMAIN = "custom_domain"          # Domain-specific aggregation logic

class AggregationResult:
    """Result of aggregating multiple processing results."""

    def __init__(self):
        self.success: bool = False
        self.aggregated_output: Dict[str, Any] = {}
        self.confidence: float = 0.0
        self.reasoning: str = ""
        self.contributing_results: List[Dict[str, Any]] = []
        self.aggregation_metadata: Dict[str, Any] = {}
        self.quality_score: float = 0.0
        self.requires_human_review: bool = False

class DomainResultCombiner:
    """
    Domain-specific result aggregation and combination logic.

    This class handles combining results from:
    - Multiple workers working on the same task
    - Multiple processing steps in a complex workflow
    - Parallel processing branches that need to be merged
    """

    def __init__(self):
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()
        self.domain_name = self.domain_config["domain"]["name"]

    async def combine_worker_results(
        self,
        task_results: List[Dict[str, Any]],
        original_request: Dict[str, Any],
        aggregation_strategy: AggregationStrategy = AggregationStrategy.WEIGHTED_AVERAGE
    ) -> AggregationResult:
        """
        Combine results from multiple workers who worked on the same task.

        Args:
            task_results: List of results from different workers
            original_request: The original task request
            aggregation_strategy: How to combine the results

        Returns:
            AggregationResult with combined output
        """

        result = AggregationResult()

        try:
            # Step 1: Validate input results
            valid_results = await self._validate_results_for_aggregation(task_results)
            if not valid_results:
                result.success = False
                result.reasoning = "No valid results to aggregate"
                return result

            # Step 2: Apply aggregation strategy
            if aggregation_strategy == AggregationStrategy.MAJORITY_VOTE:
                aggregated = await self._majority_vote_aggregation(valid_results)
            elif aggregation_strategy == AggregationStrategy.WEIGHTED_AVERAGE:
                aggregated = await self._weighted_average_aggregation(valid_results)
            elif aggregation_strategy == AggregationStrategy.BEST_CONFIDENCE:
                aggregated = await self._best_confidence_aggregation(valid_results)
            elif aggregation_strategy == AggregationStrategy.CONSENSUS_BUILDING:
                aggregated = await self._consensus_building_aggregation(valid_results)
            elif aggregation_strategy == AggregationStrategy.EXPERT_OVERRIDE:
                aggregated = await self._expert_override_aggregation(valid_results)
            elif aggregation_strategy == AggregationStrategy.CUSTOM_DOMAIN:
                aggregated = await self._custom_domain_aggregation(valid_results, original_request)
            else:
                aggregated = await self._weighted_average_aggregation(valid_results)

            # Step 3: Validate aggregated result
            result.success = True
            result.aggregated_output = aggregated["output"]
            result.confidence = aggregated["confidence"]
            result.reasoning = aggregated["reasoning"]
            result.contributing_results = valid_results
            result.aggregation_metadata = aggregated.get("metadata", {})

            # Step 4: Calculate quality score
            result.quality_score = await self._calculate_aggregation_quality(result, original_request)

            # Step 5: Determine if human review is needed
            result.requires_human_review = await self._requires_human_review(result)

            return result

        except Exception as e:
            result.success = False
            result.reasoning = f"Aggregation failed: {str(e)}"
            result.requires_human_review = True
            return result

    async def combine_workflow_steps(
        self,
        step_results: Dict[str, Dict[str, Any]],
        workflow_context: Dict[str, Any]
    ) -> AggregationResult:
        """
        Combine results from different steps in a complex workflow.

        Args:
            step_results: Dictionary mapping step names to their results
            workflow_context: Context information about the workflow

        Returns:
            AggregationResult with combined workflow output
        """

        result = AggregationResult()

        try:
            # Step 1: Validate workflow step results
            valid_steps = await self._validate_workflow_steps(step_results)

            # Step 2: Combine step outputs in domain-specific way
            combined_output = await self._combine_workflow_outputs(valid_steps, workflow_context)

            # Step 3: Calculate overall confidence
            overall_confidence = await self._calculate_workflow_confidence(valid_steps)

            # Step 4: Generate reasoning
            reasoning = await self._generate_workflow_reasoning(valid_steps, combined_output)

            result.success = True
            result.aggregated_output = combined_output
            result.confidence = overall_confidence
            result.reasoning = reasoning
            result.contributing_results = list(step_results.values())

            return result

        except Exception as e:
            result.success = False
            result.reasoning = f"Workflow combination failed: {str(e)}"
            result.requires_human_review = True
            return result

    # Aggregation strategy implementations

    async def _majority_vote_aggregation(self, results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Use majority voting to aggregate results.

        Best for: Classification tasks, discrete outputs
        """
        # Count occurrences of each output
        output_counts = {}
        total_confidence = 0.0

        for result in results:
            output_key = json.dumps(result.get("output", {}), sort_keys=True)
            if output_key not in output_counts:
                output_counts[output_key] = {"count": 0, "results": [], "confidence_sum": 0.0}

            output_counts[output_key]["count"] += 1
            output_counts[output_key]["results"].append(result)
            output_counts[output_key]["confidence_sum"] += result.get("confidence", 0.5)

        # Find most common output
        most_common = max(output_counts.items(), key=lambda x: x[1]["count"])
        winning_output = json.loads(most_common[0])
        winning_confidence = most_common[1]["confidence_sum"] / most_common[1]["count"]

        return {
            "output": winning_output,
            "confidence": winning_confidence,
            "reasoning": f"Majority vote: {most_common[1]['count']}/{len(results)} workers agreed",
            "metadata": {
                "strategy": "majority_vote",
                "vote_counts": {k: v["count"] for k, v in output_counts.items()},
                "agreement_ratio": most_common[1]["count"] / len(results)
            }
        }

    async def _weighted_average_aggregation(self, results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Weight results by their confidence scores.

        Best for: Numerical outputs, confidence-based weighting
        """
        total_weight = sum(r.get("confidence", 0.5) for r in results)

        if total_weight == 0:
            # Fall back to simple average
            return await self._simple_average_aggregation(results)

        # Weight outputs by confidence
        aggregated_output = await self._weight_outputs_by_confidence(results, total_weight)

        # Calculate weighted confidence
        weighted_confidence = sum(
            r.get("confidence", 0.5) ** 2 for r in results
        ) / total_weight

        return {
            "output": aggregated_output,
            "confidence": weighted_confidence,
            "reasoning": f"Weighted average of {len(results)} results by confidence",
            "metadata": {
                "strategy": "weighted_average",
                "total_weight": total_weight,
                "individual_weights": [r.get("confidence", 0.5) for r in results]
            }
        }

    async def _best_confidence_aggregation(self, results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Use the result with highest confidence.

        Best for: When you trust confidence scores, expert systems
        """
        best_result = max(results, key=lambda r: r.get("confidence", 0.0))

        return {
            "output": best_result.get("output", {}),
            "confidence": best_result.get("confidence", 0.0),
            "reasoning": f"Highest confidence result selected from {len(results)} options",
            "metadata": {
                "strategy": "best_confidence",
                "selected_worker": best_result.get("worker_id", "unknown"),
                "confidence_range": [
                    min(r.get("confidence", 0.0) for r in results),
                    max(r.get("confidence", 0.0) for r in results)
                ]
            }
        }

    async def _consensus_building_aggregation(self, results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Build consensus by finding common elements across results.

        Best for: Complex outputs with multiple components
        """
        # Find consensus across different output components
        consensus_output = await self._build_consensus_output(results)

        # Calculate consensus confidence
        consensus_confidence = await self._calculate_consensus_confidence(results, consensus_output)

        return {
            "output": consensus_output,
            "confidence": consensus_confidence,
            "reasoning": f"Consensus built from {len(results)} results",
            "metadata": {
                "strategy": "consensus_building",
                "consensus_elements": await self._identify_consensus_elements(results),
                "disagreement_elements": await self._identify_disagreement_elements(results)
            }
        }

    async def _expert_override_aggregation(self, results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Let expert workers override generalist workers.

        Best for: When you have clear expert vs generalist hierarchy
        """
        # Identify expert results
        expert_results = [r for r in results if r.get("worker_type") == "expert"]

        if expert_results:
            # Use expert results with weighted average
            return await self._weighted_average_aggregation(expert_results)
        else:
            # Fall back to regular aggregation
            return await self._weighted_average_aggregation(results)

    async def _custom_domain_aggregation(
        self,
        results: List[Dict[str, Any]],
        original_request: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Apply domain-specific aggregation logic.

        TODO: Implement your domain's specific aggregation requirements.
        Examples:
        - Medical: Prioritize safety, require consensus for critical decisions
        - Financial: Weight by risk assessment, require expert approval for high-risk
        - Content: Combine moderation decisions, handle edge cases
        """

        # Template implementation - customize for your domain
        domain_output = await self._apply_domain_specific_logic(results, original_request)
        domain_confidence = await self._calculate_domain_confidence(results, domain_output)

        return {
            "output": domain_output,
            "confidence": domain_confidence,
            "reasoning": f"Domain-specific aggregation for {self.domain_name}",
            "metadata": {
                "strategy": "custom_domain",
                "domain": self.domain_name,
                "domain_factors": await self._get_domain_factors(results, original_request)
            }
        }

    # Helper methods for aggregation

    async def _validate_results_for_aggregation(self, results: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Filter out invalid results that shouldn't be included in aggregation."""
        valid_results = []

        for result in results:
            # Basic validation
            if not isinstance(result, dict):
                continue

            if not result.get("success", False):
                continue

            if "output" not in result:
                continue

            # Domain-specific validation
            if await self._is_result_valid_for_domain(result):
                valid_results.append(result)

        return valid_results

    async def _is_result_valid_for_domain(self, result: Dict[str, Any]) -> bool:
        """
        Check if a result is valid for domain-specific aggregation.

        TODO: Implement domain-specific validation logic.
        """
        # Template implementation
        confidence = result.get("confidence", 0.0)
        min_confidence = self.quality_thresholds.get("min_confidence", 0.5)

        return confidence >= min_confidence * 0.8  # Allow slightly lower confidence for aggregation

    async def _weight_outputs_by_confidence(
        self,
        results: List[Dict[str, Any]],
        total_weight: float
    ) -> Dict[str, Any]:
        """
        Weight numerical outputs by confidence scores.

        TODO: Implement based on your domain's output format.
        """
        # Template implementation for simple outputs
        if not results:
            return {}

        # For non-numerical outputs, use highest confidence
        if not all(isinstance(r.get("output", {}).get("value"), (int, float)) for r in results):
            best_result = max(results, key=lambda r: r.get("confidence", 0.0))
            return best_result.get("output", {})

        # For numerical outputs, calculate weighted average
        weighted_sum = sum(
            r.get("output", {}).get("value", 0) * r.get("confidence", 0.5)
            for r in results
        )

        return {"value": weighted_sum / total_weight if total_weight > 0 else 0}

    async def _apply_domain_specific_logic(
        self,
        results: List[Dict[str, Any]],
        original_request: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Apply domain-specific aggregation logic.

        TODO: Implement your domain's specific requirements.
        """
        # Template implementation - customize for your domain
        return results[0].get("output", {}) if results else {}

    async def _calculate_domain_confidence(
        self,
        results: List[Dict[str, Any]],
        aggregated_output: Dict[str, Any]
    ) -> float:
        """Calculate confidence using domain-specific criteria."""
        if not results:
            return 0.0

        # Simple average as template
        confidences = [r.get("confidence", 0.5) for r in results]
        return statistics.mean(confidences)

    async def _requires_human_review(self, aggregation_result: AggregationResult) -> bool:
        """Determine if aggregated result requires human review."""
        # Low confidence
        if aggregation_result.confidence < self.quality_thresholds.get("human_review_threshold", 0.7):
            return True

        # Low agreement between workers
        if len(aggregation_result.contributing_results) > 1:
            confidences = [r.get("confidence", 0.5) for r in aggregation_result.contributing_results]
            if max(confidences) - min(confidences) > 0.3:  # High disagreement
                return True

        # Domain-specific review criteria
        return await self._domain_requires_review(aggregation_result)

    async def _domain_requires_review(self, aggregation_result: AggregationResult) -> bool:
        """Domain-specific criteria for human review."""
        # TODO: Implement domain-specific review requirements
        return False

# Example usage and testing
if __name__ == "__main__":
    import asyncio

    async def test_result_combiner():
        """Test the result combiner with sample data."""
        combiner = DomainResultCombiner()

        # Sample results from multiple workers
        sample_results = [
            {
                "success": True,
                "output": {"analysis": "positive", "score": 0.8},
                "confidence": 0.85,
                "worker_id": "worker_1"
            },
            {
                "success": True,
                "output": {"analysis": "positive", "score": 0.75},
                "confidence": 0.90,
                "worker_id": "worker_2"
            },
            {
                "success": True,
                "output": {"analysis": "neutral", "score": 0.6},
                "confidence": 0.70,
                "worker_id": "worker_3"
            }
        ]

        # Test aggregation
        result = await combiner.combine_worker_results(
            sample_results,
            {"task_type": "analysis"},
            AggregationStrategy.WEIGHTED_AVERAGE
        )

        print("✅ Aggregation test results:")
        print(f"   Success: {result.success}")
        print(f"   Confidence: {result.confidence:.2f}")
        print(f"   Output: {result.aggregated_output}")
        print(f"   Reasoning: {result.reasoning}")

    # Run test
    asyncio.run(test_result_combiner())
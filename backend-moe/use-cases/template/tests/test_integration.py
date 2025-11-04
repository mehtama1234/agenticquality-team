"""
Integration Tests for Domain Template
====================================

Test the complete 6-step workflow integration for your domain.
Copy and customize these tests for your specific domain.
"""

import asyncio
import pytest
from typing import Dict, Any

# Import your domain components
from ..config import get_domain_config, get_quality_thresholds
from ..01_get_requests.domain_request_handler import DomainRequest
from ..02_route_work.domain_person_finder import DomainPersonFinder
from ..03_do_work.domain_specialist import DomainSpecialist
from ..04_check_quality.domain_work_quality_checker import DomainWorkQualityChecker
from ..05_aggregate_results.domain_result_combiner import DomainResultCombiner, AggregationStrategy
from ..06_package_results.domain_result_packager import DomainResultPackager, PackagingRequirements, OutputFormat, DeliveryMethod

# Import shared system components
from backend_moe.src.routing.routing_context import RoutingContext
from agents.contracts.base_contract import ProcessingContext

class TestDomainIntegration:
    """Test complete domain workflow integration."""

    def setup_method(self):
        """Setup test fixtures."""
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()
        self.domain_name = self.domain_config["domain"]["name"]

    async def test_complete_workflow_success(self):
        """Test successful execution of complete 6-step workflow."""

        # Step 1: Prepare test request
        test_request = {
            "task_type": "analysis",
            "data": {
                "content": "Sample content for domain analysis",
                "metadata": {"source": "test"}
            },
            "priority": "normal",
            "client_id": "test_client_001"
        }

        # Step 2: Test routing (Step 02)
        person_finder = DomainPersonFinder()
        routing_context = RoutingContext(
            request_id="test_request_001",
            priority="normal",
            timeout_seconds=300
        )

        routing_result = await person_finder.find_best_person_for_job(
            test_request,
            routing_context
        )

        assert routing_result is not None
        assert "selected_worker" in routing_result
        assert routing_result["confidence"] > 0.0
        print(f"✅ Routing: Selected {routing_result['selected_worker']['name']}")

        # Step 3: Test processing (Step 03)
        specialist = DomainSpecialist()
        processing_context = ProcessingContext(
            request_id="test_request_001",
            workflow_id="test_workflow",
            min_confidence=self.quality_thresholds["min_confidence"],
            timeout_seconds=300
        )

        processing_result = await specialist.process_request(
            test_request["data"],
            processing_context
        )

        assert processing_result.success is True
        assert processing_result.output is not None
        assert processing_result.confidence > 0.0
        print(f"✅ Processing: Success with {processing_result.confidence:.2f} confidence")

        # Step 4: Test quality checking (Step 04)
        quality_checker = DomainWorkQualityChecker()
        quality_result = await quality_checker.check_if_work_is_good_enough(
            processing_result.__dict__,
            test_request
        )

        assert quality_result.overall_score > 0.0
        assert len(quality_result.quality_dimensions) > 0
        print(f"✅ Quality: Score {quality_result.overall_score:.2f}, Pass: {quality_result.passes_quality}")

        # Step 5: Test aggregation (Step 05) - simulate multiple results
        result_combiner = DomainResultCombiner()

        # Create multiple similar results for aggregation test
        multiple_results = [
            processing_result.__dict__,
            {
                "success": True,
                "output": processing_result.output,
                "confidence": processing_result.confidence * 0.95,
                "worker_id": "test_worker_2"
            }
        ]

        aggregation_result = await result_combiner.combine_worker_results(
            multiple_results,
            test_request,
            AggregationStrategy.WEIGHTED_AVERAGE
        )

        assert aggregation_result.success is True
        assert aggregation_result.confidence > 0.0
        print(f"✅ Aggregation: Combined {len(multiple_results)} results")

        # Step 6: Test packaging (Step 06)
        result_packager = DomainResultPackager()
        packaging_requirements = PackagingRequirements(
            output_format=OutputFormat.JSON,
            delivery_method=DeliveryMethod.API_RESPONSE,
            include_metadata=True,
            include_quality_metrics=True
        )

        final_package = await result_packager.package_for_client(
            aggregation_result.__dict__,
            packaging_requirements,
            test_request
        )

        assert final_package.package_id is not None
        assert final_package.formatted_output is not None
        assert final_package.size_bytes > 0
        print(f"✅ Packaging: Created package {final_package.package_id}")

        print("\n🎉 Complete workflow test PASSED!")
        return True

    async def test_workflow_with_quality_failure(self):
        """Test workflow when quality checks fail."""

        # Create request that should fail quality
        failing_request = {
            "task_type": "analysis",
            "data": {
                "content": "",  # Empty content should cause quality issues
                "metadata": {"source": "test"}
            },
            "priority": "low",
            "client_id": "test_client_002"
        }

        # Process through workflow
        specialist = DomainSpecialist()
        processing_context = ProcessingContext(
            request_id="test_request_002",
            workflow_id="test_workflow",
            min_confidence=0.9,  # High threshold
            timeout_seconds=300
        )

        processing_result = await specialist.process_request(
            failing_request["data"],
            processing_context
        )

        # Quality check should flag issues
        quality_checker = DomainWorkQualityChecker()
        quality_result = await quality_checker.check_if_work_is_good_enough(
            processing_result.__dict__,
            failing_request
        )

        # Verify quality issues are detected
        assert quality_result.overall_score < 0.9 or processing_result.requires_human_review
        print(f"✅ Quality failure detected: Score {quality_result.overall_score:.2f}")

        return True

    async def test_multiple_workers_aggregation(self):
        """Test aggregation with multiple workers giving different results."""

        # Simulate results from multiple workers with disagreement
        conflicting_results = [
            {
                "success": True,
                "output": {"analysis": "positive", "score": 0.8},
                "confidence": 0.85,
                "worker_id": "worker_1",
                "worker_type": "specialist"
            },
            {
                "success": True,
                "output": {"analysis": "negative", "score": 0.3},
                "confidence": 0.80,
                "worker_id": "worker_2",
                "worker_type": "generalist"
            },
            {
                "success": True,
                "output": {"analysis": "positive", "score": 0.75},
                "confidence": 0.90,
                "worker_id": "worker_3",
                "worker_type": "expert"
            }
        ]

        result_combiner = DomainResultCombiner()

        # Test different aggregation strategies
        strategies = [
            AggregationStrategy.MAJORITY_VOTE,
            AggregationStrategy.WEIGHTED_AVERAGE,
            AggregationStrategy.BEST_CONFIDENCE,
            AggregationStrategy.EXPERT_OVERRIDE
        ]

        for strategy in strategies:
            result = await result_combiner.combine_worker_results(
                conflicting_results,
                {"task_type": "analysis"},
                strategy
            )

            assert result.success is True
            assert result.confidence > 0.0
            assert len(result.contributing_results) == len(conflicting_results)
            print(f"✅ {strategy.value}: Combined with confidence {result.confidence:.2f}")

        return True

    async def test_different_output_formats(self):
        """Test packaging with different output formats."""

        # Sample processing result
        sample_result = {
            "success": True,
            "output": {
                "analysis": "Test analysis result",
                "metrics": {"score": 0.85, "confidence": 0.90},
                "recommendations": ["Recommendation 1", "Recommendation 2"]
            },
            "confidence": 0.88,
            "quality_score": 0.92
        }

        sample_request = {
            "request_id": "test_format_001",
            "task_type": "analysis",
            "client_id": "test_client"
        }

        result_packager = DomainResultPackager()

        # Test different output formats
        formats_to_test = [
            OutputFormat.JSON,
            OutputFormat.XML,
            OutputFormat.CSV,
            OutputFormat.TEXT
        ]

        for output_format in formats_to_test:
            requirements = PackagingRequirements(
                output_format=output_format,
                delivery_method=DeliveryMethod.API_RESPONSE,
                include_metadata=True
            )

            package = await result_packager.package_for_client(
                sample_result,
                requirements,
                sample_request
            )

            assert package.package_id is not None
            assert package.formatted_output is not None
            assert package.format_type == output_format
            print(f"✅ {output_format.value}: Package size {package.size_bytes} bytes")

        return True

    async def test_error_handling(self):
        """Test error handling throughout the workflow."""

        # Test with invalid request data
        invalid_request = {
            "task_type": None,  # Invalid task type
            "data": None,       # Invalid data
            "client_id": None   # Invalid client
        }

        # Test routing with invalid request
        person_finder = DomainPersonFinder()
        routing_context = RoutingContext(request_id="error_test", priority="normal")

        try:
            routing_result = await person_finder.find_best_person_for_job(
                invalid_request,
                routing_context
            )
            # Should handle gracefully, not crash
            print("✅ Routing: Handled invalid request gracefully")
        except Exception as e:
            print(f"✅ Routing: Expected error handled: {e}")

        # Test processing with invalid data
        specialist = DomainSpecialist()
        processing_context = ProcessingContext(
            request_id="error_test",
            workflow_id="error_workflow"
        )

        # This should return an error result, not crash
        processing_result = await specialist.process_request(
            invalid_request.get("data", {}),
            processing_context
        )

        assert processing_result.success is False
        assert processing_result.requires_human_review is True
        print("✅ Processing: Error handling working correctly")

        return True

    async def test_performance_requirements(self):
        """Test that workflow meets performance requirements."""
        import time

        start_time = time.time()

        # Run a standard workflow
        test_request = {
            "task_type": "analysis",
            "data": {"content": "Performance test content"},
            "client_id": "perf_test"
        }

        # Quick workflow test
        specialist = DomainSpecialist()
        processing_context = ProcessingContext(request_id="perf_test")

        processing_result = await specialist.process_request(
            test_request["data"],
            processing_context
        )

        end_time = time.time()
        processing_time = (end_time - start_time) * 1000  # Convert to milliseconds

        # Check against performance targets
        target_latency = self.domain_config["performance"]["target_latency_seconds"] * 1000
        assert processing_time < target_latency, f"Processing took {processing_time:.0f}ms, target is {target_latency:.0f}ms"

        print(f"✅ Performance: Completed in {processing_time:.0f}ms (target: {target_latency:.0f}ms)")
        return True

# Test runner
async def run_all_integration_tests():
    """Run all integration tests."""
    test_suite = TestDomainIntegration()
    test_suite.setup_method()

    tests = [
        ("Complete Workflow Success", test_suite.test_complete_workflow_success),
        ("Quality Failure Handling", test_suite.test_workflow_with_quality_failure),
        ("Multiple Workers Aggregation", test_suite.test_multiple_workers_aggregation),
        ("Different Output Formats", test_suite.test_different_output_formats),
        ("Error Handling", test_suite.test_error_handling),
        ("Performance Requirements", test_suite.test_performance_requirements)
    ]

    passed = 0
    failed = 0

    print(f"\n🧪 Running Integration Tests for {test_suite.domain_name} Domain")
    print("=" * 60)

    for test_name, test_func in tests:
        try:
            print(f"\n📋 {test_name}:")
            result = await test_func()
            if result:
                passed += 1
                print(f"   ✅ PASSED")
            else:
                failed += 1
                print(f"   ❌ FAILED")
        except Exception as e:
            failed += 1
            print(f"   ❌ FAILED: {e}")

    print(f"\n📊 Test Results: {passed} passed, {failed} failed")

    if failed == 0:
        print("🎉 All integration tests PASSED! Your domain is ready for deployment.")
    else:
        print("⚠️  Some tests failed. Please fix issues before deployment.")

    return failed == 0

# Main execution
if __name__ == "__main__":
    asyncio.run(run_all_integration_tests())
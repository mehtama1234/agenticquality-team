"""
Agent Contract Validation
========================
Validates that the unified MoE system maintains compatibility
with existing agent contracts and interfaces.
"""
import asyncio
import logging
from typing import Dict, Any, List, Optional
from pathlib import Path
import sys
import importlib.util

from backend_moe.core.system import MoESystem
from backend_moe.experts.base import BaseExpert

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ContractValidator:
    """Validates compatibility with existing agent contracts."""

    def __init__(self, moe_system: MoESystem):
        self.moe_system = moe_system
        self.validation_results = []

    async def validate_all_contracts(self) -> Dict[str, Any]:
        """Run all contract validation tests."""
        logger.info("Starting comprehensive contract validation...")

        validation_suite = [
            self.validate_trading_domain_contract,
            self.validate_annotation_domain_contract,
            self.validate_api_contract_compatibility,
            self.validate_task_format_compatibility,
            self.validate_response_format_compatibility,
            self.validate_error_handling_contract,
        ]

        results = {}
        for validation in validation_suite:
            try:
                result = await validation()
                results[validation.__name__] = result
                logger.info(f"✓ {validation.__name__}: {'PASSED' if result['passed'] else 'FAILED'}")
            except Exception as e:
                logger.error(f"✗ {validation.__name__}: ERROR - {e}")
                results[validation.__name__] = {
                    "passed": False,
                    "error": str(e),
                    "details": "Validation failed with exception"
                }

        # Generate summary
        total_tests = len(results)
        passed_tests = sum(1 for r in results.values() if r.get("passed", False))

        summary = {
            "total_validations": total_tests,
            "passed_validations": passed_tests,
            "failed_validations": total_tests - passed_tests,
            "success_rate": passed_tests / total_tests if total_tests > 0 else 0,
            "overall_status": "PASSED" if passed_tests == total_tests else "FAILED",
            "detailed_results": results
        }

        logger.info(f"Contract validation completed: {passed_tests}/{total_tests} passed")
        return summary

    async def validate_trading_domain_contract(self) -> Dict[str, Any]:
        """Validate trading domain contract compatibility."""
        logger.info("Validating trading domain contract...")

        try:
            # Test trading task formats that existing agents expect
            trading_tasks = [
                {
                    "type": "technical_analysis",
                    "symbol": "BTC/USD",
                    "timeframe": "1h",
                    "data": {"ohlcv": [50000, 51000, 49500, 50500, 1000]}
                },
                {
                    "type": "risk_assessment",
                    "portfolio": {"BTC": 0.5, "ETH": 0.3, "USDT": 0.2},
                    "market_conditions": "volatile"
                },
                {
                    "type": "fundamental_analysis",
                    "news": ["Fed announces rate decision", "Bitcoin ETF approved"],
                    "timeframe": "24h"
                }
            ]

            validation_results = []
            for task in trading_tasks:
                try:
                    result = await self.moe_system.process_task(task)

                    # Validate expected response format
                    is_valid = self._validate_trading_response_format(result)
                    validation_results.append({
                        "task_type": task["type"],
                        "processed": True,
                        "valid_format": is_valid,
                        "has_recommendation": "recommendation" in str(result).lower(),
                        "has_confidence": "confidence" in str(result).lower()
                    })
                except Exception as e:
                    validation_results.append({
                        "task_type": task["type"],
                        "processed": False,
                        "error": str(e)
                    })

            all_processed = all(r.get("processed", False) for r in validation_results)
            valid_formats = all(r.get("valid_format", False) for r in validation_results if r.get("processed"))

            return {
                "passed": all_processed and valid_formats,
                "details": "Trading domain contract validation",
                "task_results": validation_results,
                "summary": f"Processed {len([r for r in validation_results if r.get('processed')])}/{len(trading_tasks)} tasks"
            }

        except Exception as e:
            return {
                "passed": False,
                "error": str(e),
                "details": "Trading domain validation failed"
            }

    async def validate_annotation_domain_contract(self) -> Dict[str, Any]:
        """Validate annotation domain contract compatibility."""
        logger.info("Validating annotation domain contract...")

        try:
            # Test annotation task formats
            annotation_tasks = [
                {
                    "type": "sentiment_analysis",
                    "content": "This is a great product! I love using it."
                },
                {
                    "type": "topic_classification",
                    "content": "Machine learning algorithms are revolutionizing data analysis in healthcare."
                },
                {
                    "type": "quality_assessment",
                    "content": "The quick brown fox jumps over the lazy dog. This is a simple test sentence."
                },
                {
                    "type": "entity_extraction",
                    "content": "Apple Inc. was founded by Steve Jobs in Cupertino, California on April 1, 1976."
                }
            ]

            validation_results = []
            for task in annotation_tasks:
                try:
                    result = await self.moe_system.process_task(task)

                    # Validate expected response format
                    is_valid = self._validate_annotation_response_format(result)
                    validation_results.append({
                        "task_type": task["type"],
                        "processed": True,
                        "valid_format": is_valid,
                        "has_analysis": any(key in str(result).lower() for key in ["sentiment", "topics", "quality", "entities"])
                    })
                except Exception as e:
                    validation_results.append({
                        "task_type": task["type"],
                        "processed": False,
                        "error": str(e)
                    })

            all_processed = all(r.get("processed", False) for r in validation_results)
            valid_formats = all(r.get("valid_format", False) for r in validation_results if r.get("processed"))

            return {
                "passed": all_processed and valid_formats,
                "details": "Annotation domain contract validation",
                "task_results": validation_results,
                "summary": f"Processed {len([r for r in validation_results if r.get('processed')])}/{len(annotation_tasks)} tasks"
            }

        except Exception as e:
            return {
                "passed": False,
                "error": str(e),
                "details": "Annotation domain validation failed"
            }

    async def validate_api_contract_compatibility(self) -> Dict[str, Any]:
        """Validate API contract compatibility."""
        logger.info("Validating API contract compatibility...")

        try:
            # Test that the system provides expected API interfaces
            expected_methods = [
                "process_task",
                "register_expert",
                "get_health_status"
            ]

            method_checks = {}
            for method in expected_methods:
                method_checks[method] = hasattr(self.moe_system, method)

            # Test basic system operations
            health_status = await self.moe_system.get_health_status()
            has_health_info = "status" in health_status

            return {
                "passed": all(method_checks.values()) and has_health_info,
                "details": "API contract compatibility validation",
                "method_availability": method_checks,
                "health_check": has_health_info,
                "summary": f"API methods available: {sum(method_checks.values())}/{len(expected_methods)}"
            }

        except Exception as e:
            return {
                "passed": False,
                "error": str(e),
                "details": "API contract validation failed"
            }

    async def validate_task_format_compatibility(self) -> Dict[str, Any]:
        """Validate task format compatibility."""
        logger.info("Validating task format compatibility...")

        try:
            # Test various task formats that existing systems might use
            task_formats = [
                # Minimal task
                {"type": "test_task"},

                # Task with data
                {"type": "test_task", "data": {"key": "value"}},

                # Task with content
                {"type": "test_task", "content": "test content"},

                # Task with metadata
                {"type": "test_task", "metadata": {"source": "test"}},

                # Complex nested task
                {
                    "type": "test_task",
                    "data": {"nested": {"key": "value"}},
                    "metadata": {"priority": "high"},
                    "content": "complex task content"
                }
            ]

            format_results = []
            for i, task in enumerate(task_formats):
                try:
                    result = await self.moe_system.process_task(task)
                    format_results.append({
                        "format_index": i,
                        "accepted": True,
                        "has_result": result is not None
                    })
                except Exception as e:
                    format_results.append({
                        "format_index": i,
                        "accepted": False,
                        "error": str(e)
                    })

            all_accepted = all(r.get("accepted", False) for r in format_results)

            return {
                "passed": all_accepted,
                "details": "Task format compatibility validation",
                "format_results": format_results,
                "summary": f"Accepted formats: {len([r for r in format_results if r.get('accepted')])}/{len(task_formats)}"
            }

        except Exception as e:
            return {
                "passed": False,
                "error": str(e),
                "details": "Task format validation failed"
            }

    async def validate_response_format_compatibility(self) -> Dict[str, Any]:
        """Validate response format compatibility."""
        logger.info("Validating response format compatibility...")

        try:
            # Test that responses have expected structure
            test_task = {"type": "test_task", "data": {"test": "response_format"}}
            result = await self.moe_system.process_task(test_task)

            # Check response structure
            is_dict = isinstance(result, dict)
            has_status = "status" in result if is_dict else False
            has_result_data = any(key in result for key in ["result", "data", "response"]) if is_dict else False

            response_checks = {
                "is_dictionary": is_dict,
                "has_status_field": has_status,
                "has_result_data": has_result_data,
                "serializable": self._is_json_serializable(result)
            }

            return {
                "passed": all(response_checks.values()),
                "details": "Response format compatibility validation",
                "response_checks": response_checks,
                "sample_response": str(result)[:200] + "..." if len(str(result)) > 200 else str(result)
            }

        except Exception as e:
            return {
                "passed": False,
                "error": str(e),
                "details": "Response format validation failed"
            }

    async def validate_error_handling_contract(self) -> Dict[str, Any]:
        """Validate error handling contract."""
        logger.info("Validating error handling contract...")

        try:
            # Test error scenarios
            error_scenarios = [
                # Invalid task type
                {"type": "nonexistent_task_type", "data": {}},

                # Malformed task
                {"invalid_field": "value"},

                # Empty task
                {},

                # Task with invalid data
                {"type": "test_task", "data": "invalid_data_type"}
            ]

            error_handling_results = []
            for i, scenario in enumerate(error_scenarios):
                try:
                    result = await self.moe_system.process_task(scenario)

                    # Check if error is handled gracefully
                    has_error_info = isinstance(result, dict) and ("error" in result or result.get("status") == "error")

                    error_handling_results.append({
                        "scenario_index": i,
                        "handled_gracefully": has_error_info,
                        "returned_result": result is not None
                    })
                except Exception as e:
                    # Unhandled exception means poor error handling
                    error_handling_results.append({
                        "scenario_index": i,
                        "handled_gracefully": False,
                        "unhandled_exception": str(e)
                    })

            graceful_handling = all(r.get("handled_gracefully", False) for r in error_handling_results)

            return {
                "passed": graceful_handling,
                "details": "Error handling contract validation",
                "error_scenarios_tested": len(error_scenarios),
                "gracefully_handled": len([r for r in error_handling_results if r.get("handled_gracefully")]),
                "scenario_results": error_handling_results
            }

        except Exception as e:
            return {
                "passed": False,
                "error": str(e),
                "details": "Error handling validation failed"
            }

    def _validate_trading_response_format(self, response: Any) -> bool:
        """Validate trading response format."""
        if not isinstance(response, dict):
            return False

        # Check for common trading response fields
        response_str = str(response).lower()
        has_trading_fields = any(field in response_str for field in [
            "recommendation", "analysis", "signal", "price", "confidence"
        ])

        return has_trading_fields

    def _validate_annotation_response_format(self, response: Any) -> bool:
        """Validate annotation response format."""
        if not isinstance(response, dict):
            return False

        # Check for common annotation response fields
        response_str = str(response).lower()
        has_annotation_fields = any(field in response_str for field in [
            "sentiment", "topic", "entity", "quality", "classification", "score"
        ])

        return has_annotation_fields

    def _is_json_serializable(self, obj: Any) -> bool:
        """Check if object is JSON serializable."""
        import json
        try:
            json.dumps(obj)
            return True
        except (TypeError, ValueError):
            return False


async def run_contract_validation():
    """Run complete contract validation suite."""
    logger.info("Initializing MoE system for contract validation...")

    # Initialize MoE system with test experts
    moe_system = MoESystem()

    # Import and register experts from examples
    try:
        from examples.trading_example import TechnicalAnalysisExpert, FundamentalAnalysisExpert, RiskManagementExpert
        from examples.annotation_example import ContentClassificationExpert, QualityAssessmentExpert, AnnotationExpert

        # Register experts
        experts = [
            TechnicalAnalysisExpert(),
            FundamentalAnalysisExpert(),
            RiskManagementExpert(),
            ContentClassificationExpert(),
            QualityAssessmentExpert(),
            AnnotationExpert()
        ]

        for expert in experts:
            await moe_system.register_expert(expert)

        logger.info(f"Registered {len(experts)} experts for validation")

    except ImportError as e:
        logger.warning(f"Could not import example experts: {e}")
        # Create minimal test expert
        class TestExpert(BaseExpert):
            def __init__(self):
                super().__init__(
                    expert_id="test_expert",
                    name="Test Expert",
                    description="Expert for contract validation",
                    specializations=["test_task"]
                )

            async def process(self, task):
                return {"status": "processed", "expert_id": self.expert_id}

        await moe_system.register_expert(TestExpert())
        logger.info("Registered minimal test expert")

    # Run validation
    validator = ContractValidator(moe_system)
    results = await validator.validate_all_contracts()

    # Print results
    print("\n" + "="*60)
    print("CONTRACT VALIDATION RESULTS")
    print("="*60)
    print(f"Overall Status: {results['overall_status']}")
    print(f"Success Rate: {results['success_rate']:.1%}")
    print(f"Passed: {results['passed_validations']}/{results['total_validations']}")
    print("="*60)

    for validation_name, result in results['detailed_results'].items():
        status = "✓ PASSED" if result.get('passed', False) else "✗ FAILED"
        print(f"{status} {validation_name}")
        if not result.get('passed', False) and 'error' in result:
            print(f"   Error: {result['error']}")

    print("="*60)

    return results


if __name__ == "__main__":
    asyncio.run(run_contract_validation())
"""
Shared Pipeline Base Classes
============================

This module provides the shared base classes that all teams should inherit from
to implement the standard 6-stage pipeline architecture.

Each base class follows the Template Method pattern to ensure consistent
behavior while allowing domain-specific customization.
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import logging
import asyncio
from datetime import datetime
import uuid

logger = logging.getLogger(__name__)

# ===== SHARED DATA STRUCTURES =====

@dataclass
class ProcessingContext:
    """Context information passed through the pipeline stages."""
    request_id: str
    domain: str
    client_id: str
    priority: str
    start_time: datetime
    timeout_seconds: int
    metadata: Dict[str, Any]
    quality_requirements: Dict[str, Any]

@dataclass
class WorkerSelection:
    """Result of worker selection process."""
    worker_id: str
    worker_name: str
    confidence: float
    reasoning: str
    estimated_time_minutes: int
    capabilities: List[str]

@dataclass
class ProcessingResult:
    """Result from core work processing."""
    success: bool
    output: Dict[str, Any]
    confidence: float
    processing_time_ms: int
    worker_info: Dict[str, Any]
    error_message: Optional[str] = None
    requires_human_review: bool = False

@dataclass
class QualityAssessment:
    """Result from quality validation."""
    overall_score: float
    passed: bool
    checks_performed: List[Dict[str, Any]]
    recommendations: List[str]
    requires_human_review: bool
    quality_metrics: Dict[str, Any]

@dataclass
class AggregationResult:
    """Result from aggregating multiple processing results."""
    aggregated_output: Dict[str, Any]
    confidence: float
    source_count: int
    aggregation_method: str
    consistency_score: float

@dataclass
class DeliveryPackage:
    """Final packaged result for client delivery."""
    result_id: str
    client_output: Dict[str, Any]
    metadata: Dict[str, Any]
    confidence: float
    quality_score: float
    processing_summary: Dict[str, Any]
    requires_human_review: bool

# ===== BASE REQUEST HANDLER =====

class BaseRequestHandler(ABC):
    """
    Base class for handling incoming client requests (Stage 01).

    Teams should inherit from this class and implement validate_domain_request()
    and prepare_work_context() methods.
    """

    def __init__(self, domain_name: str):
        self.domain_name = domain_name
        self.request_stats = {
            "total_requests": 0,
            "successful_requests": 0,
            "failed_requests": 0,
            "avg_validation_time_ms": 0.0
        }

    async def handle_request(self, request_data: Dict[str, Any]) -> Tuple[bool, ProcessingContext]:
        """
        Main entry point for request handling.

        Returns:
            Tuple of (success, context) where context is None if validation failed
        """
        start_time = datetime.now()
        request_id = f"{self.domain_name}_{uuid.uuid4().hex[:8]}"

        self.request_stats["total_requests"] += 1

        try:
            # Step 1: Basic validation
            if not self._basic_validation(request_data):
                self.request_stats["failed_requests"] += 1
                return False, None

            # Step 2: Domain-specific validation
            validation_result = await self.validate_domain_request(request_data)
            if not validation_result["valid"]:
                logger.warning(f"Domain validation failed: {validation_result['errors']}")
                self.request_stats["failed_requests"] += 1
                return False, None

            # Step 3: Prepare processing context
            context = await self.prepare_work_context(request_data, request_id)

            # Step 4: Update stats
            processing_time = (datetime.now() - start_time).total_seconds() * 1000
            self._update_validation_stats(processing_time)
            self.request_stats["successful_requests"] += 1

            logger.info(f"Request {request_id} validated successfully for {self.domain_name}")
            return True, context

        except Exception as e:
            logger.error(f"Request handling failed: {str(e)}")
            self.request_stats["failed_requests"] += 1
            return False, None

    def _basic_validation(self, request_data: Dict[str, Any]) -> bool:
        """Basic validation common to all domains."""
        required_fields = ["task_type", "data", "client_id"]
        return all(field in request_data for field in required_fields)

    @abstractmethod
    async def validate_domain_request(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate domain-specific requirements.

        Returns:
            Dict with 'valid' (bool) and 'errors' (list) keys
        """
        pass

    @abstractmethod
    async def prepare_work_context(self, request_data: Dict[str, Any], request_id: str) -> ProcessingContext:
        """
        Prepare the processing context for the pipeline.

        Returns:
            ProcessingContext with all necessary information
        """
        pass

    def _update_validation_stats(self, processing_time_ms: float):
        """Update validation timing statistics."""
        current_avg = self.request_stats["avg_validation_time_ms"]
        total_requests = self.request_stats["total_requests"]
        self.request_stats["avg_validation_time_ms"] = (
            (current_avg * (total_requests - 1) + processing_time_ms) / total_requests
        )

    def get_stats(self) -> Dict[str, Any]:
        """Get request handling statistics."""
        return self.request_stats.copy()

# ===== BASE WORK ROUTER =====

class BaseWorkRouter(ABC):
    """
    Base class for routing work to appropriate workers (Stage 02).

    Teams should inherit from this class and implement route_to_best_worker()
    method with their domain-specific routing logic.
    """

    def __init__(self, domain_name: str):
        self.domain_name = domain_name
        self.routing_stats = {
            "total_routings": 0,
            "successful_routings": 0,
            "failed_routings": 0,
            "avg_routing_time_ms": 0.0
        }

    async def route_work(self, context: ProcessingContext) -> WorkerSelection:
        """
        Main entry point for work routing.

        Returns:
            WorkerSelection with details about selected worker
        """
        start_time = datetime.now()
        self.routing_stats["total_routings"] += 1

        try:
            # Step 1: Get available workers
            available_workers = await self._get_available_workers(context)
            if not available_workers:
                raise RuntimeError("No workers available")

            # Step 2: Domain-specific routing logic
            worker_selection = await self.route_to_best_worker(available_workers, context)

            # Step 3: Validate selection
            if not self._validate_worker_selection(worker_selection):
                raise ValueError("Invalid worker selection")

            # Step 4: Update stats
            processing_time = (datetime.now() - start_time).total_seconds() * 1000
            self._update_routing_stats(processing_time)
            self.routing_stats["successful_routings"] += 1

            logger.info(f"Work routed to {worker_selection.worker_name} for {context.request_id}")
            return worker_selection

        except Exception as e:
            logger.error(f"Work routing failed: {str(e)}")
            self.routing_stats["failed_routings"] += 1
            raise

    async def _get_available_workers(self, context: ProcessingContext) -> List[Dict[str, Any]]:
        """Get list of available workers."""
        # This would typically query a worker registry
        # For now, return mock data
        return [
            {
                "worker_id": f"{self.domain_name}_worker_1",
                "name": f"{self.domain_name.title()} Expert 1",
                "capabilities": [self.domain_name, "general"],
                "load_factor": 0.3,
                "success_rate": 0.92,
                "avg_confidence": 0.87
            },
            {
                "worker_id": f"{self.domain_name}_worker_2",
                "name": f"{self.domain_name.title()} Expert 2",
                "capabilities": [self.domain_name, "advanced"],
                "load_factor": 0.1,
                "success_rate": 0.95,
                "avg_confidence": 0.91
            }
        ]

    @abstractmethod
    async def route_to_best_worker(self, available_workers: List[Dict[str, Any]], context: ProcessingContext) -> WorkerSelection:
        """
        Route work to the best available worker using domain-specific logic.

        Args:
            available_workers: List of available workers
            context: Processing context

        Returns:
            WorkerSelection with chosen worker details
        """
        pass

    def _validate_worker_selection(self, selection: WorkerSelection) -> bool:
        """Validate that worker selection is valid."""
        return (
            selection.worker_id and
            selection.worker_name and
            0.0 <= selection.confidence <= 1.0 and
            selection.estimated_time_minutes > 0
        )

    def _update_routing_stats(self, processing_time_ms: float):
        """Update routing timing statistics."""
        current_avg = self.routing_stats["avg_routing_time_ms"]
        total_routings = self.routing_stats["total_routings"]
        self.routing_stats["avg_routing_time_ms"] = (
            (current_avg * (total_routings - 1) + processing_time_ms) / total_routings
        )

    def get_stats(self) -> Dict[str, Any]:
        """Get routing statistics."""
        return self.routing_stats.copy()

# ===== BASE WORK PROCESSOR =====

class BaseWorkProcessor(ABC):
    """
    Base class for executing core work logic (Stage 03).

    Teams should inherit from this class and implement execute_core_logic()
    and handle_errors() methods.
    """

    def __init__(self, domain_name: str):
        self.domain_name = domain_name
        self.processing_stats = {
            "total_tasks": 0,
            "successful_tasks": 0,
            "failed_tasks": 0,
            "avg_processing_time_ms": 0.0
        }

    async def process_work(self, context: ProcessingContext, worker: WorkerSelection) -> ProcessingResult:
        """
        Main entry point for work processing.

        Returns:
            ProcessingResult with processing outcome
        """
        start_time = datetime.now()
        self.processing_stats["total_tasks"] += 1

        try:
            # Step 1: Prepare for processing
            await self._prepare_processing(context, worker)

            # Step 2: Execute core domain logic
            result = await self.execute_core_logic(context, worker)

            # Step 3: Post-process result
            final_result = await self._post_process_result(result, context, worker, start_time)

            # Step 4: Update stats
            self.processing_stats["successful_tasks"] += 1
            self._update_processing_stats(final_result.processing_time_ms)

            logger.info(f"Work processing completed for {context.request_id}")
            return final_result

        except Exception as e:
            logger.error(f"Work processing failed: {str(e)}")

            # Handle error with domain-specific logic
            error_result = await self.handle_errors(e, context, worker)

            # Update stats
            processing_time = (datetime.now() - start_time).total_seconds() * 1000
            error_result.processing_time_ms = int(processing_time)
            self.processing_stats["failed_tasks"] += 1
            self._update_processing_stats(processing_time)

            return error_result

    async def _prepare_processing(self, context: ProcessingContext, worker: WorkerSelection):
        """Prepare for processing (can be overridden by subclasses)."""
        logger.info(f"Preparing processing for {context.request_id} with {worker.worker_name}")

    @abstractmethod
    async def execute_core_logic(self, context: ProcessingContext, worker: WorkerSelection) -> ProcessingResult:
        """
        Execute the core domain-specific processing logic.

        Args:
            context: Processing context with request data
            worker: Selected worker information

        Returns:
            ProcessingResult with the outcome
        """
        pass

    @abstractmethod
    async def handle_errors(self, error: Exception, context: ProcessingContext, worker: WorkerSelection) -> ProcessingResult:
        """
        Handle processing errors with domain-specific logic.

        Args:
            error: The exception that occurred
            context: Processing context
            worker: Worker information

        Returns:
            ProcessingResult indicating error handling outcome
        """
        pass

    async def _post_process_result(self, result: ProcessingResult, context: ProcessingContext,
                                 worker: WorkerSelection, start_time: datetime) -> ProcessingResult:
        """Post-process the result (can be overridden by subclasses)."""
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        result.processing_time_ms = int(processing_time)
        result.worker_info = {
            "worker_id": worker.worker_id,
            "worker_name": worker.worker_name,
            "estimated_time": worker.estimated_time_minutes
        }
        return result

    def _update_processing_stats(self, processing_time_ms: float):
        """Update processing timing statistics."""
        current_avg = self.processing_stats["avg_processing_time_ms"]
        total_tasks = self.processing_stats["total_tasks"]
        self.processing_stats["avg_processing_time_ms"] = (
            (current_avg * (total_tasks - 1) + processing_time_ms) / total_tasks
        )

    def get_stats(self) -> Dict[str, Any]:
        """Get processing statistics."""
        return self.processing_stats.copy()

# ===== BASE QUALITY VALIDATOR =====

class BaseQualityValidator(ABC):
    """
    Base class for quality validation (Stage 04).

    Teams should inherit from this class and implement validate_domain_quality()
    method with their domain-specific quality checks.
    """

    def __init__(self, domain_name: str, min_quality_threshold: float = 0.7):
        self.domain_name = domain_name
        self.min_quality_threshold = min_quality_threshold
        self.validation_stats = {
            "total_validations": 0,
            "passed_validations": 0,
            "failed_validations": 0,
            "avg_quality_score": 0.0
        }

    async def validate_quality(self, result: ProcessingResult, context: ProcessingContext) -> QualityAssessment:
        """
        Main entry point for quality validation.

        Returns:
            QualityAssessment with validation results
        """
        self.validation_stats["total_validations"] += 1

        try:
            # Step 1: Basic quality checks
            basic_checks = await self._perform_basic_checks(result, context)

            # Step 2: Domain-specific quality validation
            domain_checks = await self.validate_domain_quality(result, context)

            # Step 3: Combine all checks
            all_checks = basic_checks + domain_checks
            overall_score = self._calculate_overall_score(all_checks)

            # Step 4: Determine if quality passes
            passed = overall_score >= self.min_quality_threshold

            # Step 5: Generate recommendations
            recommendations = self._generate_recommendations(all_checks, overall_score)

            # Step 6: Create assessment
            assessment = QualityAssessment(
                overall_score=overall_score,
                passed=passed,
                checks_performed=all_checks,
                recommendations=recommendations,
                requires_human_review=self._requires_human_review(overall_score, all_checks),
                quality_metrics=self._extract_quality_metrics(all_checks)
            )

            # Step 7: Update stats
            if passed:
                self.validation_stats["passed_validations"] += 1
            else:
                self.validation_stats["failed_validations"] += 1
            self._update_quality_stats(overall_score)

            logger.info(f"Quality validation completed: {overall_score:.2f} ({'PASSED' if passed else 'FAILED'})")
            return assessment

        except Exception as e:
            logger.error(f"Quality validation failed: {str(e)}")
            self.validation_stats["failed_validations"] += 1

            # Return failed assessment
            return QualityAssessment(
                overall_score=0.0,
                passed=False,
                checks_performed=[],
                recommendations=["Quality validation system error - manual review required"],
                requires_human_review=True,
                quality_metrics={}
            )

    async def _perform_basic_checks(self, result: ProcessingResult, context: ProcessingContext) -> List[Dict[str, Any]]:
        """Perform basic quality checks common to all domains."""
        checks = []

        # Check for output completeness
        completeness_score = 1.0 if result.output and result.success else 0.0
        checks.append({
            "check_name": "output_completeness",
            "score": completeness_score,
            "weight": 0.2,
            "details": "Output exists and processing succeeded",
            "passed": completeness_score >= 0.8
        })

        # Check confidence level
        confidence_check = result.confidence >= 0.6
        checks.append({
            "check_name": "confidence_level",
            "score": result.confidence,
            "weight": 0.3,
            "details": f"Processing confidence: {result.confidence:.2f}",
            "passed": confidence_check
        })

        return checks

    @abstractmethod
    async def validate_domain_quality(self, result: ProcessingResult, context: ProcessingContext) -> List[Dict[str, Any]]:
        """
        Perform domain-specific quality validation.

        Args:
            result: Processing result to validate
            context: Processing context

        Returns:
            List of quality check results
        """
        pass

    def _calculate_overall_score(self, checks: List[Dict[str, Any]]) -> float:
        """Calculate weighted overall quality score."""
        if not checks:
            return 0.0

        total_weighted_score = sum(check["score"] * check["weight"] for check in checks)
        total_weight = sum(check["weight"] for check in checks)

        return total_weighted_score / total_weight if total_weight > 0 else 0.0

    def _generate_recommendations(self, checks: List[Dict[str, Any]], overall_score: float) -> List[str]:
        """Generate recommendations based on quality checks."""
        recommendations = []

        failed_checks = [check for check in checks if not check["passed"]]

        for check in failed_checks:
            if check["check_name"] == "output_completeness":
                recommendations.append("Ensure processing completes successfully and produces output")
            elif check["check_name"] == "confidence_level":
                recommendations.append("Review processing logic to improve confidence levels")
            else:
                recommendations.append(f"Address issues with {check['check_name']}")

        if overall_score < 0.5:
            recommendations.append("Consider reassigning to a different worker or escalating to human review")

        return recommendations

    def _requires_human_review(self, overall_score: float, checks: List[Dict[str, Any]]) -> bool:
        """Determine if human review is required."""
        return (
            overall_score < self.min_quality_threshold or
            overall_score < 0.6 or
            any(check["check_name"] == "critical_error" and not check["passed"] for check in checks)
        )

    def _extract_quality_metrics(self, checks: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Extract quality metrics for monitoring."""
        return {
            "total_checks": len(checks),
            "passed_checks": sum(1 for check in checks if check["passed"]),
            "failed_checks": sum(1 for check in checks if not check["passed"]),
            "check_details": {check["check_name"]: check["score"] for check in checks}
        }

    def _update_quality_stats(self, quality_score: float):
        """Update quality statistics."""
        current_avg = self.validation_stats["avg_quality_score"]
        total_validations = self.validation_stats["total_validations"]
        self.validation_stats["avg_quality_score"] = (
            (current_avg * (total_validations - 1) + quality_score) / total_validations
        )

    def get_stats(self) -> Dict[str, Any]:
        """Get quality validation statistics."""
        return self.validation_stats.copy()

# ===== BASE RESULT AGGREGATOR =====

class BaseResultAggregator(ABC):
    """
    Base class for aggregating multiple results (Stage 05).

    Teams should inherit from this class and implement aggregate_domain_results()
    method when multiple processing results need to be combined.
    """

    def __init__(self, domain_name: str):
        self.domain_name = domain_name
        self.aggregation_stats = {
            "total_aggregations": 0,
            "successful_aggregations": 0,
            "failed_aggregations": 0
        }

    async def aggregate_results(self, results: List[ProcessingResult], context: ProcessingContext) -> AggregationResult:
        """
        Main entry point for result aggregation.

        Returns:
            AggregationResult with combined results
        """
        self.aggregation_stats["total_aggregations"] += 1

        try:
            # Step 1: Validate inputs
            if not self._validate_aggregation_inputs(results):
                raise ValueError("Invalid aggregation inputs")

            # Step 2: Perform domain-specific aggregation
            aggregated_result = await self.aggregate_domain_results(results, context)

            # Step 3: Calculate consistency score
            consistency_score = self._calculate_consistency_score(results)
            aggregated_result.consistency_score = consistency_score

            # Step 4: Update stats
            self.aggregation_stats["successful_aggregations"] += 1

            logger.info(f"Results aggregated successfully: {len(results)} sources")
            return aggregated_result

        except Exception as e:
            logger.error(f"Result aggregation failed: {str(e)}")
            self.aggregation_stats["failed_aggregations"] += 1
            raise

    def _validate_aggregation_inputs(self, results: List[ProcessingResult]) -> bool:
        """Validate that aggregation inputs are valid."""
        if not results:
            return False

        # Check that all results are successful
        return all(result.success for result in results)

    @abstractmethod
    async def aggregate_domain_results(self, results: List[ProcessingResult], context: ProcessingContext) -> AggregationResult:
        """
        Aggregate multiple results using domain-specific logic.

        Args:
            results: List of processing results to aggregate
            context: Processing context

        Returns:
            AggregationResult with combined output
        """
        pass

    def _calculate_consistency_score(self, results: List[ProcessingResult]) -> float:
        """Calculate how consistent the results are."""
        if len(results) <= 1:
            return 1.0

        # Simple consistency based on confidence variance
        confidences = [result.confidence for result in results]
        avg_confidence = sum(confidences) / len(confidences)
        variance = sum((c - avg_confidence) ** 2 for c in confidences) / len(confidences)

        # Lower variance = higher consistency
        return max(0.0, 1.0 - variance)

    def get_stats(self) -> Dict[str, Any]:
        """Get aggregation statistics."""
        return self.aggregation_stats.copy()

# ===== BASE RESULT PACKAGER =====

class BaseResultPackager(ABC):
    """
    Base class for packaging results for client delivery (Stage 06).

    Teams should inherit from this class and implement package_for_client()
    method to format results appropriately for their domain.
    """

    def __init__(self, domain_name: str):
        self.domain_name = domain_name
        self.packaging_stats = {
            "total_packages": 0,
            "successful_packages": 0,
            "failed_packages": 0
        }

    async def package_result(self,
                           processing_result: ProcessingResult,
                           quality_assessment: QualityAssessment,
                           context: ProcessingContext,
                           aggregation_result: Optional[AggregationResult] = None) -> DeliveryPackage:
        """
        Main entry point for result packaging.

        Returns:
            DeliveryPackage ready for client delivery
        """
        self.packaging_stats["total_packages"] += 1

        try:
            # Step 1: Prepare base package info
            result_id = f"{context.request_id}_result"

            # Step 2: Domain-specific packaging
            client_output = await self.package_for_client(
                processing_result, quality_assessment, context, aggregation_result
            )

            # Step 3: Prepare metadata
            metadata = await self._prepare_metadata(
                processing_result, quality_assessment, context, aggregation_result
            )

            # Step 4: Create delivery package
            package = DeliveryPackage(
                result_id=result_id,
                client_output=client_output,
                metadata=metadata,
                confidence=self._calculate_final_confidence(processing_result, quality_assessment),
                quality_score=quality_assessment.overall_score,
                processing_summary=self._create_processing_summary(processing_result, context),
                requires_human_review=self._determine_human_review_need(quality_assessment, processing_result)
            )

            # Step 5: Update stats
            self.packaging_stats["successful_packages"] += 1

            logger.info(f"Result packaged successfully for {context.request_id}")
            return package

        except Exception as e:
            logger.error(f"Result packaging failed: {str(e)}")
            self.packaging_stats["failed_packages"] += 1
            raise

    @abstractmethod
    async def package_for_client(self,
                               processing_result: ProcessingResult,
                               quality_assessment: QualityAssessment,
                               context: ProcessingContext,
                               aggregation_result: Optional[AggregationResult] = None) -> Dict[str, Any]:
        """
        Package the result for client delivery using domain-specific formatting.

        Args:
            processing_result: Core processing result
            quality_assessment: Quality validation results
            context: Processing context
            aggregation_result: Aggregation result if applicable

        Returns:
            Dict with client-formatted output
        """
        pass

    async def _prepare_metadata(self,
                              processing_result: ProcessingResult,
                              quality_assessment: QualityAssessment,
                              context: ProcessingContext,
                              aggregation_result: Optional[AggregationResult] = None) -> Dict[str, Any]:
        """Prepare metadata for the delivery package."""
        end_time = datetime.now()
        total_processing_time = (end_time - context.start_time).total_seconds() * 1000

        metadata = {
            "domain": self.domain_name,
            "processing_time_ms": int(total_processing_time),
            "worker_info": processing_result.worker_info,
            "quality_checks": len(quality_assessment.checks_performed),
            "recommendations": quality_assessment.recommendations,
            "timestamp": end_time.isoformat(),
            "pipeline_version": "1.0.0"
        }

        if aggregation_result:
            metadata["aggregation"] = {
                "source_count": aggregation_result.source_count,
                "method": aggregation_result.aggregation_method,
                "consistency_score": aggregation_result.consistency_score
            }

        return metadata

    def _calculate_final_confidence(self, processing_result: ProcessingResult, quality_assessment: QualityAssessment) -> float:
        """Calculate final confidence combining processing and quality scores."""
        return (processing_result.confidence + quality_assessment.overall_score) / 2

    def _create_processing_summary(self, processing_result: ProcessingResult, context: ProcessingContext) -> Dict[str, Any]:
        """Create a summary of the processing pipeline."""
        return {
            "request_id": context.request_id,
            "domain": context.domain,
            "success": processing_result.success,
            "processing_time_ms": processing_result.processing_time_ms,
            "priority": context.priority
        }

    def _determine_human_review_need(self, quality_assessment: QualityAssessment, processing_result: ProcessingResult) -> bool:
        """Determine if human review is needed."""
        return (
            quality_assessment.requires_human_review or
            processing_result.requires_human_review or
            not quality_assessment.passed
        )

    def get_stats(self) -> Dict[str, Any]:
        """Get packaging statistics."""
        return self.packaging_stats.copy()
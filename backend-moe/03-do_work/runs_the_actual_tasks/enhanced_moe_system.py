"""
Enhanced MoE System with Domain-Modality Support
===============================================

Enhanced version of the UnifiedMoESystem that supports the new
domain-modality architecture for handling multiple use cases
across different domains and modalities.
"""

import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional, Union

from .system import UnifiedMoESystem
from .task import Task, TaskResult, TaskStatus
from .integration_registry import IntegrationRegistry
from ..domains.base.domain import DomainType
from ..modalities.base.modality import ModalityType

logger = logging.getLogger(__name__)


class EnhancedMoESystem(UnifiedMoESystem):
    """
    Enhanced MoE System with domain-modality support.

    Extends the base UnifiedMoESystem with:
    - Automatic domain-modality detection and routing
    - Integration-specific processing pipelines
    - Cross-domain learning and optimization
    - Comprehensive metrics across all integrations
    """

    def __init__(self, config=None):
        super().__init__(config)

        # Integration-specific tracking
        self.integration_stats = {}
        self.domain_performance = {}
        self.modality_performance = {}

        # Enhanced system capabilities
        self.supported_domains = set()
        self.supported_modalities = set()
        self._update_supported_capabilities()

    def _update_supported_capabilities(self):
        """Update supported domains and modalities based on registered integrations"""
        integrations = IntegrationRegistry.list_integrations()

        for integration in integrations:
            if integration.status == "active":
                self.supported_domains.add(integration.domain_type)
                self.supported_modalities.add(integration.modality_type)

    async def process_task_enhanced(self, task: Task) -> TaskResult:
        """
        Process task using the enhanced domain-modality architecture.

        This is the main entry point that automatically routes tasks
        to appropriate domain-modality integrations.
        """
        start_time = datetime.now()

        try:
            # 1. Automatic integration routing
            integration = IntegrationRegistry.route_task_to_integration(task)

            if not integration:
                # Fallback to base system
                logger.warning(f"No integration found for task {task.task_id}, using base system")
                return await super().process_task(task)

            # 2. Enhanced processing with integration
            result = await self._process_with_integration(task, integration)

            # 3. Update integration-specific metrics
            await self._update_integration_metrics(task, integration, result, start_time)

            return result

        except Exception as e:
            logger.error(f"Enhanced processing failed for task {task.task_id}: {e}")

            # Attempt fallback to base system
            try:
                logger.info(f"Attempting fallback processing for task {task.task_id}")
                result = await super().process_task(task)
                result.metadata["fallback_used"] = True
                return result
            except Exception as fallback_error:
                logger.error(f"Fallback processing also failed: {fallback_error}")
                raise

    async def _process_with_integration(self, task: Task, integration) -> TaskResult:
        """Process task using specific domain-modality integration"""
        integration_name = integration.integration_profile.name
        domain = integration.integration_profile.domain_type.value
        modality = integration.integration_profile.modality_type.value

        logger.info(f"Processing task {task.task_id} with {integration_name} ({domain}+{modality})")

        # Check if this is a specialized integration with custom processing
        if hasattr(integration, 'process_security_video_annotation'):
            # Video annotation integration
            result_data = await integration.process_security_video_annotation(task)
        else:
            # Generic integration processing
            result_data = await integration.process_task(task)

        # Convert integration result to TaskResult
        if result_data.get("success", False):
            task_result = TaskResult(
                task_id=task.task_id,
                success=True,
                result=result_data.get("final_result", result_data),
                confidence=result_data.get("final_result", {}).get("processing_summary", {}).get("overall_confidence", 0.85),
                processing_time_ms=result_data.get("processing_time_ms", 0),
                metadata={
                    "integration_name": integration_name,
                    "domain": domain,
                    "modality": modality,
                    "integration_version": "1.0.0",
                    "automation_rate": result_data.get("automation_rate", 0.0),
                    "quality_metrics": result_data.get("quality_metrics", {}),
                    "validation": result_data.get("validation", {}),
                    "recommendations": result_data.get("recommendations", [])
                }
            )
        else:
            # Handle integration failure
            task_result = TaskResult(
                task_id=task.task_id,
                success=False,
                result={"error": result_data.get("error", "Integration processing failed")},
                confidence=0.0,
                processing_time_ms=result_data.get("processing_time_ms", 0),
                metadata={
                    "integration_name": integration_name,
                    "domain": domain,
                    "modality": modality,
                    "error_analysis": result_data.get("error_analysis", {}),
                    "recovery_suggestions": result_data.get("recovery_suggestions", [])
                }
            )

        return task_result

    async def _update_integration_metrics(self, task: Task, integration, result: TaskResult, start_time: datetime):
        """Update metrics for integration performance tracking"""
        integration_name = integration.integration_profile.name
        domain = integration.integration_profile.domain_type.value
        modality = integration.integration_profile.modality_type.value

        processing_time = (datetime.now() - start_time).total_seconds() * 1000

        # Update integration-specific stats
        if integration_name not in self.integration_stats:
            self.integration_stats[integration_name] = {
                "tasks_processed": 0,
                "success_rate": 0.0,
                "avg_processing_time_ms": 0.0,
                "avg_confidence": 0.0,
                "automation_rate": 0.0,
                "quality_scores": []
            }

        stats = self.integration_stats[integration_name]
        stats["tasks_processed"] += 1

        # Update success rate
        if result.success:
            stats["success_rate"] = ((stats["success_rate"] * (stats["tasks_processed"] - 1)) + 1.0) / stats["tasks_processed"]
        else:
            stats["success_rate"] = (stats["success_rate"] * (stats["tasks_processed"] - 1)) / stats["tasks_processed"]

        # Update average processing time
        stats["avg_processing_time_ms"] = ((stats["avg_processing_time_ms"] * (stats["tasks_processed"] - 1)) + processing_time) / stats["tasks_processed"]

        # Update average confidence
        if result.confidence is not None:
            stats["avg_confidence"] = ((stats["avg_confidence"] * (stats["tasks_processed"] - 1)) + result.confidence) / stats["tasks_processed"]

        # Update automation rate
        automation_rate = result.metadata.get("automation_rate", 0.0)
        stats["automation_rate"] = ((stats["automation_rate"] * (stats["tasks_processed"] - 1)) + automation_rate) / stats["tasks_processed"]

        # Update domain performance
        if domain not in self.domain_performance:
            self.domain_performance[domain] = {"tasks": 0, "success_rate": 0.0, "avg_quality": 0.0}

        domain_stats = self.domain_performance[domain]
        domain_stats["tasks"] += 1

        if result.success:
            domain_stats["success_rate"] = ((domain_stats["success_rate"] * (domain_stats["tasks"] - 1)) + 1.0) / domain_stats["tasks"]
        else:
            domain_stats["success_rate"] = (domain_stats["success_rate"] * (domain_stats["tasks"] - 1)) / domain_stats["tasks"]

        # Update modality performance
        if modality not in self.modality_performance:
            self.modality_performance[modality] = {"tasks": 0, "success_rate": 0.0, "avg_processing_time": 0.0}

        modality_stats = self.modality_performance[modality]
        modality_stats["tasks"] += 1

        if result.success:
            modality_stats["success_rate"] = ((modality_stats["success_rate"] * (modality_stats["tasks"] - 1)) + 1.0) / modality_stats["tasks"]
        else:
            modality_stats["success_rate"] = (modality_stats["success_rate"] * (modality_stats["tasks"] - 1)) / modality_stats["tasks"]

        modality_stats["avg_processing_time"] = ((modality_stats["avg_processing_time"] * (modality_stats["tasks"] - 1)) + processing_time) / modality_stats["tasks"]

    def get_enhanced_system_status(self) -> Dict[str, Any]:
        """Get comprehensive system status including integration metrics"""
        base_status = super().get_system_status()

        # Add integration-specific status
        integration_status = IntegrationRegistry.get_integration_status()

        enhanced_status = {
            **base_status,
            "integration_system": {
                "total_integrations": integration_status["total_integrations"],
                "active_integrations": integration_status["active_integrations"],
                "supported_domains": [d.value for d in self.supported_domains],
                "supported_modalities": [m.value for m in self.supported_modalities],
                "domain_coverage": integration_status["domain_coverage"],
                "modality_coverage": integration_status["modality_coverage"]
            },
            "integration_performance": self.integration_stats,
            "domain_performance": self.domain_performance,
            "modality_performance": self.modality_performance
        }

        return enhanced_status

    def get_integration_recommendations(self) -> Dict[str, List[str]]:
        """Get recommendations for system optimization"""
        recommendations = {
            "high_priority": [],
            "medium_priority": [],
            "low_priority": []
        }

        # Check integration coverage gaps
        coverage_gaps = IntegrationRegistry.validate_integration_coverage()

        if coverage_gaps["high_priority"]:
            recommendations["high_priority"].append(
                f"Implement missing high-priority integrations: {', '.join(coverage_gaps['high_priority'])}"
            )

        # Performance-based recommendations
        for integration_name, stats in self.integration_stats.items():
            if stats["success_rate"] < 0.90:
                recommendations["high_priority"].append(
                    f"Improve {integration_name} success rate (currently {stats['success_rate']:.2%})"
                )

            if stats["automation_rate"] < 0.60:
                recommendations["medium_priority"].append(
                    f"Increase {integration_name} automation rate (currently {stats['automation_rate']:.2%})"
                )

            if stats["avg_processing_time_ms"] > 60000:  # > 1 minute
                recommendations["medium_priority"].append(
                    f"Optimize {integration_name} processing time (currently {stats['avg_processing_time_ms']:.0f}ms)"
                )

        # Domain performance recommendations
        for domain, stats in self.domain_performance.items():
            if stats["success_rate"] < 0.85:
                recommendations["high_priority"].append(
                    f"Improve {domain} domain performance (success rate: {stats['success_rate']:.2%})"
                )

        return recommendations

    async def process_batch_with_integrations(self, tasks: List[Task]) -> List[TaskResult]:
        """Process a batch of tasks using appropriate integrations"""
        results = []

        # Group tasks by integration type for efficient processing
        integration_groups = {}

        for task in tasks:
            integration = IntegrationRegistry.route_task_to_integration(task)
            integration_key = integration.integration_profile.name if integration else "base_system"

            if integration_key not in integration_groups:
                integration_groups[integration_key] = []

            integration_groups[integration_key].append((task, integration))

        # Process each group
        for integration_key, task_integration_pairs in integration_groups.items():
            logger.info(f"Processing {len(task_integration_pairs)} tasks with {integration_key}")

            # Process tasks in parallel within each integration type
            integration_tasks = []

            for task, integration in task_integration_pairs:
                if integration:
                    integration_tasks.append(self._process_with_integration(task, integration))
                else:
                    integration_tasks.append(super().process_task(task))

            # Execute in parallel
            integration_results = await asyncio.gather(*integration_tasks, return_exceptions=True)

            # Handle results and exceptions
            for i, result in enumerate(integration_results):
                if isinstance(result, Exception):
                    # Create error result
                    task, _ = task_integration_pairs[i]
                    error_result = TaskResult(
                        task_id=task.task_id,
                        success=False,
                        result={"error": str(result)},
                        confidence=0.0,
                        processing_time_ms=0,
                        metadata={"batch_processing_error": True}
                    )
                    results.append(error_result)
                else:
                    results.append(result)

        return results

    def get_integration_by_name(self, integration_name: str):
        """Get integration instance by name"""
        integrations = IntegrationRegistry.list_integrations()

        for registration in integrations:
            if registration.name == integration_name:
                return IntegrationRegistry.get_integration(
                    registration.domain_type,
                    registration.modality_type
                )

        return None

    def list_available_integrations(self) -> List[Dict[str, Any]]:
        """List all available integrations with their capabilities"""
        integrations = IntegrationRegistry.list_integrations()

        integration_list = []
        for registration in integrations:
            stats = self.integration_stats.get(registration.name, {})

            integration_info = {
                "name": registration.name,
                "description": registration.description,
                "domain": registration.domain_type.value,
                "modality": registration.modality_type.value,
                "supported_task_types": registration.supported_task_types,
                "maintainer": registration.maintainer,
                "version": registration.version,
                "status": registration.status,
                "performance": {
                    "tasks_processed": stats.get("tasks_processed", 0),
                    "success_rate": stats.get("success_rate", 0.0),
                    "avg_processing_time_ms": stats.get("avg_processing_time_ms", 0.0),
                    "automation_rate": stats.get("automation_rate", 0.0)
                }
            }

            integration_list.append(integration_info)

        return integration_list
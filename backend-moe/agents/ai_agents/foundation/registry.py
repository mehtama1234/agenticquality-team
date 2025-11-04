"""
Expert Registry System
======================
Central registry for managing all experts in the MoE system.
"""

from typing import Dict, List, Optional, Set
from collections import defaultdict
import logging

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from .base import UnifiedExpert, ExpertType, ExpertCapability

logger = logging.getLogger(__name__)


class ExpertRegistry:
    """Central registry for all experts in the MoE system"""

    def __init__(self):
        self.experts: Dict[str, UnifiedExpert] = {}
        self.experts_by_type: Dict[ExpertType, List[UnifiedExpert]] = defaultdict(list)
        self.experts_by_capability: Dict[ExpertCapability, List[UnifiedExpert]] = defaultdict(list)
        self.experts_by_domain: Dict[str, List[UnifiedExpert]] = defaultdict(list)

    def register_expert(self, expert: UnifiedExpert) -> bool:
        """Register an expert with the system"""
        try:
            if expert.expert_id in self.experts:
                logger.warning(f"Expert {expert.expert_id} already registered, updating...")

            # Add to main registry
            self.experts[expert.expert_id] = expert

            # Add to type index
            self.experts_by_type[expert.expert_type].append(expert)

            # Add to capability index
            for capability in expert.capabilities:
                self.experts_by_capability[capability].append(expert)

            # Add to domain index
            for domain in expert.domains:
                self.experts_by_domain[domain].append(expert)

            logger.info(f"Registered expert: {expert.name} ({expert.expert_id})")
            return True

        except Exception as e:
            logger.error(f"Failed to register expert {expert.expert_id}: {e}")
            return False

    def unregister_expert(self, expert_id: str) -> bool:
        """Unregister an expert from the system"""
        if expert_id not in self.experts:
            logger.warning(f"Expert {expert_id} not found for unregistration")
            return False

        expert = self.experts[expert_id]

        # Remove from all indices
        del self.experts[expert_id]

        # Remove from type index
        if expert in self.experts_by_type[expert.expert_type]:
            self.experts_by_type[expert.expert_type].remove(expert)

        # Remove from capability index
        for capability in expert.capabilities:
            if expert in self.experts_by_capability[capability]:
                self.experts_by_capability[capability].remove(expert)

        # Remove from domain index
        for domain in expert.domains:
            if expert in self.experts_by_domain[domain]:
                self.experts_by_domain[domain].remove(expert)

        logger.info(f"Unregistered expert: {expert.name} ({expert_id})")
        return True

    def get_expert(self, expert_id: str) -> Optional[UnifiedExpert]:
        """Get a specific expert by ID"""
        return self.experts.get(expert_id)

    def get_experts_by_type(self, expert_type: ExpertType) -> List[UnifiedExpert]:
        """Get all experts of a specific type"""
        return self.experts_by_type[expert_type].copy()

    def get_experts_by_capability(self, capability: ExpertCapability) -> List[UnifiedExpert]:
        """Get all experts with a specific capability"""
        return self.experts_by_capability[capability].copy()

    def get_experts_by_domain(self, domain: str) -> List[UnifiedExpert]:
        """Get all experts for a specific domain"""
        return self.experts_by_domain[domain].copy()

    def find_capable_experts(
        self,
        task: Dict[str, any],
        required_capabilities: List[ExpertCapability] = None,
        preferred_domains: List[str] = None,
        expert_types: List[ExpertType] = None
    ) -> List[UnifiedExpert]:
        """Find experts capable of handling a task"""

        candidates = list(self.experts.values())

        # Filter by expert type
        if expert_types:
            candidates = [e for e in candidates if e.expert_type in expert_types]

        # Filter by required capabilities
        if required_capabilities:
            candidates = [
                e for e in candidates
                if any(cap in e.capabilities for cap in required_capabilities)
            ]

        # Filter by domain preference
        if preferred_domains:
            domain_candidates = [
                e for e in candidates
                if any(domain in e.domains for domain in preferred_domains)
            ]
            if domain_candidates:
                candidates = domain_candidates

        # Filter by task compatibility
        capable_experts = [e for e in candidates if e.can_handle_task(task)]

        return capable_experts

    def get_available_experts(self) -> List[UnifiedExpert]:
        """Get all currently available experts"""
        return [expert for expert in self.experts.values() if expert.is_available()]

    def get_expert_statistics(self) -> Dict[str, any]:
        """Get registry statistics"""
        total_experts = len(self.experts)
        available_experts = len(self.get_available_experts())

        type_counts = {
            expert_type.value: len(experts)
            for expert_type, experts in self.experts_by_type.items()
        }

        capability_counts = {
            capability.value: len(experts)
            for capability, experts in self.experts_by_capability.items()
        }

        return {
            "total_experts": total_experts,
            "available_experts": available_experts,
            "utilization_rate": (total_experts - available_experts) / max(1, total_experts),
            "experts_by_type": type_counts,
            "experts_by_capability": capability_counts,
            "domains_covered": list(self.experts_by_domain.keys())
        }

    def get_expert_performance_summary(self) -> Dict[str, any]:
        """Get performance summary for all experts"""
        performance_data = {}

        for expert_id, expert in self.experts.items():
            metrics = expert.metrics
            performance_data[expert_id] = {
                "name": expert.name,
                "type": expert.expert_type.value,
                "total_tasks": metrics.total_tasks_processed,
                "average_time": metrics.average_processing_time,
                "success_rate": metrics.success_rate,
                "average_confidence": metrics.average_confidence,
                "performance_score": expert.get_performance_score(),
                "current_load": expert.current_load,
                "load_factor": expert.get_load_factor()
            }

        return performance_data

    def health_check(self) -> Dict[str, any]:
        """Perform health check on all registered experts"""
        health_data = {
            "registry_status": "healthy",
            "total_experts": len(self.experts),
            "expert_health": {}
        }

        unhealthy_count = 0

        for expert_id, expert in self.experts.items():
            # Basic health checks
            is_healthy = True
            health_issues = []

            # Check if expert is overloaded
            if expert.get_load_factor() > 0.9:
                is_healthy = False
                health_issues.append("High load")

            # Check if expert has poor performance
            if expert.get_performance_score() < 0.3:
                is_healthy = False
                health_issues.append("Poor performance")

            # Check if expert hasn't processed tasks recently
            if expert.metrics.total_tasks_processed == 0:
                health_issues.append("No tasks processed")

            if not is_healthy:
                unhealthy_count += 1

            health_data["expert_health"][expert_id] = {
                "status": "healthy" if is_healthy else "unhealthy",
                "issues": health_issues,
                "load_factor": expert.get_load_factor(),
                "performance_score": expert.get_performance_score()
            }

        # Overall health assessment
        if unhealthy_count > len(self.experts) * 0.3:  # More than 30% unhealthy
            health_data["registry_status"] = "unhealthy"
        elif unhealthy_count > 0:
            health_data["registry_status"] = "degraded"

        health_data["unhealthy_experts"] = unhealthy_count

        return health_data

    def __len__(self) -> int:
        return len(self.experts)

    def __contains__(self, expert_id: str) -> bool:
        return expert_id in self.experts

    def __iter__(self):
        return iter(self.experts.values())


# Global registry instance
_global_registry = None


def get_global_registry() -> ExpertRegistry:
    """Get the global expert registry instance"""
    global _global_registry
    if _global_registry is None:
        _global_registry = ExpertRegistry()
    return _global_registry


def register_expert(expert: UnifiedExpert) -> bool:
    """Register an expert with the global registry"""
    return get_global_registry().register_expert(expert)


def get_expert(expert_id: str) -> Optional[UnifiedExpert]:
    """Get an expert from the global registry"""
    return get_global_registry().get_expert(expert_id)
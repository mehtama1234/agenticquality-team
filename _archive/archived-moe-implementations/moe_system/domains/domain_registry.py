"""
Domain Registry - Central Domain Configuration Management
========================================================

Manages domain configurations and provides easy access to domain-specific
settings for the MoE system.
"""

from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from .domain_progression import DomainConfig, DomainStakes, DomainProgressionSystem

class DomainRegistry:
    """
    Central registry for domain configurations

    Provides easy access to domain settings and integrates with
    the progression system.
    """

    def __init__(self):
        self.domains: Dict[str, DomainConfig] = {}
        self.progression_system = DomainProgressionSystem()

    def register(self, domain_name: str, config: Dict[str, Any]) -> None:
        """Register a domain with custom configuration"""
        stakes = DomainStakes(config.get("stakes", "medium"))
        domain_config = self.progression_system.register_domain(
            domain_name, stakes, config
        )
        self.domains[domain_name] = domain_config

    def get_domain(self, domain_name: str) -> Optional[DomainConfig]:
        """Get domain configuration"""
        return self.domains.get(domain_name)

    def list_domains(self) -> List[str]:
        """List all registered domains"""
        return list(self.domains.keys())

    def get_automation_threshold(self, domain_name: str) -> float:
        """Get automation threshold for domain"""
        domain = self.get_domain(domain_name)
        if domain:
            return domain.min_confidence_threshold
        return 0.8  # Default threshold
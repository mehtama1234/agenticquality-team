"""Agent Registry - Manages agent registration and discovery"""

from typing import Dict, List, Optional, Any, Tuple
from datetime import datetime
import json
from pathlib import Path

from .base_contract import AgentContract, AgentMetadata


class AgentRegistry:
    """
    Central registry for all agents in the marketplace.
    Tracks ownership, versioning, and enables discovery.
    """

    def __init__(self, storage_path: str = "./agent_registry"):
        self.storage_path = Path(storage_path)
        self.storage_path.mkdir(exist_ok=True)
        self._agents: Dict[str, AgentMetadata] = {}
        self._team_agents: Dict[str, List[str]] = {}
        self._instances: Dict[str, AgentContract] = {}
        self.load_registry()

    def register_agent(
        self,
        agent_class: type,
        team: str,
        override_metadata: Dict[str, Any] = None
    ) -> str:
        """
        Register a new agent with the marketplace.

        Args:
            agent_class: The agent class that implements AgentContract
            team: Team identifier
            override_metadata: Optional metadata overrides

        Returns:
            Agent ID
        """

        # Create instance to get metadata
        instance = agent_class()

        # Validate contract compliance
        if not isinstance(instance, AgentContract):
            raise ValueError(f"{agent_class.__name__} does not implement AgentContract")

        # Get metadata
        metadata = instance.metadata

        # Apply overrides if provided
        if override_metadata:
            metadata_dict = metadata.model_dump()
            metadata_dict.update(override_metadata)
            metadata = AgentMetadata(**metadata_dict)

        # Validate team ownership
        if metadata.team != team:
            raise ValueError(f"Team mismatch: {metadata.team} != {team}")

        # Store in registry
        self._agents[metadata.id] = metadata

        # Track by team
        if team not in self._team_agents:
            self._team_agents[team] = []
        if metadata.id not in self._team_agents[team]:
            self._team_agents[team].append(metadata.id)

        # Save to disk
        self.save_agent_metadata(metadata)

        return metadata.id

    def get_agent(self, agent_id: str) -> Optional[AgentMetadata]:
        """Get agent metadata by ID"""
        return self._agents.get(agent_id)

    def search_agents(
        self,
        team: str = None,
        category: str = None,
        capabilities: List[str] = None,
        tags: List[str] = None
    ) -> List[AgentMetadata]:
        """
        Search for agents based on criteria.

        Args:
            team: Filter by team
            category: Filter by category
            capabilities: Required capabilities
            tags: Required tags

        Returns:
            List of matching agents
        """

        results = []

        for agent_id, metadata in self._agents.items():
            # Team filter
            if team and metadata.team != team:
                continue

            # Category filter
            if category and metadata.category != category:
                continue

            # Capabilities filter
            if capabilities:
                agent_capabilities = self.get_agent_capabilities(agent_id)
                if not all(cap in agent_capabilities for cap in capabilities):
                    continue

            # Tags filter
            if tags:
                if not all(tag in metadata.tags for tag in tags):
                    continue

            results.append(metadata)

        return results

    def get_team_agents(self, team: str) -> List[AgentMetadata]:
        """Get all agents owned by a team"""
        agent_ids = self._team_agents.get(team, [])
        return [self._agents[aid] for aid in agent_ids if aid in self._agents]

    def get_agent_capabilities(self, agent_id: str) -> List[str]:
        """Get capabilities of an agent"""
        if agent_id in self._instances:
            return self._instances[agent_id].get_capabilities()

        # Try to load from metadata
        metadata = self._agents.get(agent_id)
        if metadata:
            # This would normally load the agent class dynamically
            # For now, return empty list
            return []

        return []

    def create_instance(self, agent_id: str, config: Dict[str, Any] = None) -> AgentContract:
        """
        Create an instance of an agent.

        Args:
            agent_id: Agent identifier
            config: Configuration for initialization

        Returns:
            Agent instance
        """

        if agent_id not in self._agents:
            raise ValueError(f"Agent {agent_id} not found in registry")

        # Check if instance already exists
        if agent_id in self._instances:
            return self._instances[agent_id]

        # Load agent class dynamically
        # This is simplified - in production, would use importlib
        from src.agents.validation_accuracy_agent import ValidationAccuracyAgent

        # Create instance based on ID
        if agent_id == "QE-VALIDATION-ACCURACY":
            instance = ValidationAccuracyAgent()
        else:
            raise NotImplementedError(f"Agent {agent_id} not yet implemented")

        # Initialize with config
        if config:
            import asyncio
            asyncio.run(instance.initialize(config))

        # Cache instance
        self._instances[agent_id] = instance

        return instance

    def get_marketplace_stats(self) -> Dict[str, Any]:
        """Get marketplace statistics"""
        team_counts = {}
        for team, agents in self._team_agents.items():
            team_counts[team] = len(agents)

        category_counts = {}
        for metadata in self._agents.values():
            category = metadata.category
            category_counts[category] = category_counts.get(category, 0) + 1

        return {
            "total_agents": len(self._agents),
            "total_teams": len(self._team_agents),
            "agents_by_team": team_counts,
            "agents_by_category": category_counts,
            "last_updated": datetime.now().isoformat()
        }

    def save_agent_metadata(self, metadata: AgentMetadata):
        """Save agent metadata to disk"""
        file_path = self.storage_path / f"{metadata.id}.json"
        with open(file_path, 'w') as f:
            json.dump(metadata.model_dump(), f, indent=2, default=str)

    def load_registry(self):
        """Load all agents from disk"""
        for json_file in self.storage_path.glob("*.json"):
            try:
                with open(json_file, 'r') as f:
                    data = json.load(f)
                    metadata = AgentMetadata(**data)
                    self._agents[metadata.id] = metadata

                    # Rebuild team index
                    team = metadata.team
                    if team not in self._team_agents:
                        self._team_agents[team] = []
                    if metadata.id not in self._team_agents[team]:
                        self._team_agents[team].append(metadata.id)

            except Exception as e:
                print(f"Error loading {json_file}: {e}")

    def validate_agent_contract(self, agent_class: type) -> Tuple[bool, List[str]]:
        """
        Validate that an agent class properly implements the contract.

        Returns:
            Tuple of (is_valid, list_of_issues)
        """

        issues = []

        try:
            instance = agent_class()
        except Exception as e:
            issues.append(f"Cannot instantiate agent: {e}")
            return False, issues

        # Check if it's an AgentContract
        if not isinstance(instance, AgentContract):
            issues.append("Does not implement AgentContract")
            return False, issues

        # Check required properties
        try:
            metadata = instance.metadata
            if not metadata:
                issues.append("metadata property returns None")
        except Exception as e:
            issues.append(f"Error accessing metadata: {e}")

        # Check required methods
        required_methods = [
            'validate_input',
            'get_input_schema',
            'get_output_schema',
            'get_capabilities',
            'estimate_processing_time',
            'get_confidence_threshold'
        ]

        for method_name in required_methods:
            if not hasattr(instance, method_name):
                issues.append(f"Missing required method: {method_name}")
            elif not callable(getattr(instance, method_name)):
                issues.append(f"{method_name} is not callable")

        # Check async methods
        import inspect
        async_methods = ['initialize', 'shutdown', 'health_check', 'process']

        for method_name in async_methods:
            if not hasattr(instance, method_name):
                issues.append(f"Missing required async method: {method_name}")
            else:
                method = getattr(instance, method_name)
                if not inspect.iscoroutinefunction(method):
                    issues.append(f"{method_name} is not an async method")

        return len(issues) == 0, issues


class TeamRegistry:
    """Registry of teams and their permissions"""

    TEAMS = {
        "quality-engineering": {
            "name": "Quality Engineering",
            "contact": "quality@company.com",
            "domains": ["testing", "validation", "quality"],
            "agent_prefix": "QE-"
        },
        "data-science": {
            "name": "Data Science Team",
            "contact": "datascience@company.com",
            "domains": ["ml", "analytics", "prediction"],
            "agent_prefix": "DS-"
        },
        "platform": {
            "name": "Platform Engineering",
            "contact": "platform@company.com",
            "domains": ["infrastructure", "integration", "processing"],
            "agent_prefix": "PLATFORM-"
        },
        "product": {
            "name": "Product Team",
            "contact": "product@company.com",
            "domains": ["business", "workflow", "rules"],
            "agent_prefix": "PRODUCT-"
        },
        "ai-engineering": {
            "name": "AI Engineering",
            "contact": "ai@company.com",
            "domains": ["llm", "nlp", "vision", "generation"],
            "agent_prefix": "AI-"
        }
    }

    @classmethod
    def validate_team_agent_id(cls, team: str, agent_id: str) -> bool:
        """Validate that agent ID matches team prefix"""
        if team not in cls.TEAMS:
            return False

        expected_prefix = cls.TEAMS[team]["agent_prefix"]
        return agent_id.startswith(expected_prefix)

    @classmethod
    def get_team_info(cls, team: str) -> Dict[str, Any]:
        """Get team information"""
        return cls.TEAMS.get(team, {})
"""
Guideline Knowledge Graph Manager
State-of-the-art semantic storage for guideline analysis using existing Mem0 infrastructure
"""

from typing import Dict, Any, List, Optional, Tuple
from datetime import datetime
from dataclasses import dataclass, asdict
import json
import uuid
from enum import Enum

from mem0 import Memory
from src.memory.memory_manager import MemoryManager
from agents.contracts.base_contract import ProcessingResult


class EntityType(Enum):
    """Semantic entity types in guideline knowledge graph"""
    GUIDELINE = "guideline"
    WORKFLOW_PATTERN = "workflow_pattern"
    AGENT_CAPABILITY = "agent_capability"
    QUALITY_DIMENSION = "quality_dimension"
    BUSINESS_DOMAIN = "business_domain"
    TASK_TYPE = "task_type"
    PERFORMANCE_METRIC = "performance_metric"
    CLIENT_REQUIREMENT = "client_requirement"


class RelationType(Enum):
    """Relationship types between entities"""
    REQUIRES = "requires"
    PRODUCES = "produces"
    BELONGS_TO = "belongs_to"
    SIMILAR_TO = "similar_to"
    IMPROVES = "improves"
    VALIDATES = "validates"
    ORCHESTRATES = "orchestrates"
    LEARNED_FROM = "learned_from"
    CUSTOMIZES = "customizes"


@dataclass
class SemanticEntity:
    """Semantic entity in the knowledge graph"""
    id: str
    type: EntityType
    name: str
    properties: Dict[str, Any]
    embeddings: Optional[List[float]] = None
    created_at: datetime = None
    updated_at: datetime = None

    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.now()
        if self.updated_at is None:
            self.updated_at = datetime.now()


@dataclass
class SemanticRelationship:
    """Relationship between semantic entities"""
    id: str
    source_entity_id: str
    target_entity_id: str
    type: RelationType
    properties: Dict[str, Any]
    confidence: float
    created_at: datetime = None

    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.now()


class GuidelineKnowledgeGraph:
    """
    Manages semantic knowledge graph for guideline analysis
    Uses existing Mem0 infrastructure with graph memory backend
    """

    def __init__(self, memory_manager: MemoryManager):
        self.memory_manager = memory_manager

        # Configure Mem0 for graph storage if available
        self.graph_config = {
            "vector_store": {
                "provider": "chroma",  # For semantic search
                "config": {
                    "host": "localhost",
                    "port": 8000
                }
            },
            "graph_store": {
                "provider": "neo4j",  # For relationship storage
                "config": {
                    "url": "bolt://localhost:7687",
                    "username": "neo4j",
                    "password": "password"
                }
            },
            "llm": {
                "provider": "openai",
                "config": {
                    "model": "gpt-4",
                    "temperature": 0.1
                }
            }
        }

        # Initialize specialized memory for guideline analysis
        try:
            self.knowledge_memory = Memory(config=self.graph_config)
        except Exception as e:
            print(f"Using fallback memory for guideline knowledge: {e}")
            self.knowledge_memory = self.memory_manager.memory

        # Namespace for guideline analysis
        self.GUIDELINE_NAMESPACE = "guideline_analysis"

    async def store_guideline_analysis(
        self,
        guideline_id: str,
        analysis_result: Dict[str, Any]
    ) -> str:
        """
        Store complete guideline analysis as semantic entities and relationships
        """

        # 1. Create main guideline entity
        guideline_entity = await self._create_guideline_entity(
            guideline_id, analysis_result
        )

        # 2. Create workflow pattern entities
        workflow_entities = await self._create_workflow_entities(
            analysis_result.get('workflow_pattern', {})
        )

        # 3. Create agent capability entities
        agent_entities = await self._create_agent_entities(
            analysis_result.get('agent_requirements', [])
        )

        # 4. Create quality dimension entities
        quality_entities = await self._create_quality_entities(
            analysis_result.get('quality_framework', {})
        )

        # 5. Create performance metric entities
        performance_entities = await self._create_performance_entities(
            analysis_result.get('performance_impact', {})
        )

        # 6. Create semantic relationships
        relationships = await self._create_semantic_relationships(
            guideline_entity,
            workflow_entities,
            agent_entities,
            quality_entities,
            performance_entities
        )

        # 7. Store everything in knowledge graph
        storage_result = await self._store_semantic_graph(
            [guideline_entity] + workflow_entities + agent_entities + quality_entities + performance_entities,
            relationships
        )

        return storage_result

    async def _create_guideline_entity(
        self,
        guideline_id: str,
        analysis_result: Dict[str, Any]
    ) -> SemanticEntity:
        """Create semantic entity for guideline"""

        properties = {
            "client_id": analysis_result.get('metadata', {}).get('client', 'unknown'),
            "domain": analysis_result.get('semantic_classification', {}).get('domain'),
            "task_type": analysis_result.get('semantic_classification', {}).get('task_type'),
            "complexity": analysis_result.get('semantic_classification', {}).get('complexity'),
            "business_context": analysis_result.get('semantic_classification', {}).get('business_context'),
            "friendly_name": analysis_result.get('friendly_name', ''),
            "business_description": analysis_result.get('business_description', ''),
            "time_reduction": analysis_result.get('performance_impact', {}).get('time_metrics', {}).get('reduction_percentage', 0),
            "cost_savings": analysis_result.get('performance_impact', {}).get('business_metrics', {}).get('annual_savings_per_annotator', 0)
        }

        return SemanticEntity(
            id=f"guideline_{guideline_id}",
            type=EntityType.GUIDELINE,
            name=guideline_id,
            properties=properties
        )

    async def _create_workflow_entities(
        self,
        workflow_data: Dict[str, Any]
    ) -> List[SemanticEntity]:
        """Create entities for workflow patterns"""

        entities = []
        stages = workflow_data.get('stages', [])

        for i, stage in enumerate(stages):
            entity = SemanticEntity(
                id=f"workflow_stage_{uuid.uuid4().hex[:8]}",
                type=EntityType.WORKFLOW_PATTERN,
                name=stage.get('name', f'stage_{i}'),
                properties={
                    "stage_order": i,
                    "stage_type": stage.get('type', 'unknown'),
                    "description": stage.get('description', ''),
                    "inputs": stage.get('inputs', []),
                    "outputs": stage.get('outputs', []),
                    "customizable": stage.get('customization_points', [])
                }
            )
            entities.append(entity)

        return entities

    async def _create_agent_entities(
        self,
        agent_requirements: List[str]
    ) -> List[SemanticEntity]:
        """Create entities for agent capabilities"""

        entities = []
        for requirement in agent_requirements:
            entity = SemanticEntity(
                id=f"agent_capability_{uuid.uuid4().hex[:8]}",
                type=EntityType.AGENT_CAPABILITY,
                name=requirement,
                properties={
                    "description": requirement,
                    "category": self._categorize_agent_capability(requirement),
                    "complexity": "medium",  # Default, could be analyzed
                    "reusability": "high"
                }
            )
            entities.append(entity)

        return entities

    async def _create_quality_entities(
        self,
        quality_data: Dict[str, Any]
    ) -> List[SemanticEntity]:
        """Create entities for quality dimensions"""

        entities = []
        dimensions = quality_data.get('dimensions', [])

        for dimension in dimensions:
            entity = SemanticEntity(
                id=f"quality_dim_{uuid.uuid4().hex[:8]}",
                type=EntityType.QUALITY_DIMENSION,
                name=dimension.get('name', 'unknown'),
                properties={
                    "weight": dimension.get('weight', 0.0),
                    "measurable": dimension.get('measurable', True),
                    "description": dimension.get('description', ''),
                    "measurement_method": dimension.get('measurement', 'unknown')
                }
            )
            entities.append(entity)

        return entities

    async def _create_performance_entities(
        self,
        performance_data: Dict[str, Any]
    ) -> List[SemanticEntity]:
        """Create entities for performance metrics"""

        entities = []
        time_metrics = performance_data.get('time_metrics', {})

        if time_metrics:
            entity = SemanticEntity(
                id=f"perf_metric_{uuid.uuid4().hex[:8]}",
                type=EntityType.PERFORMANCE_METRIC,
                name="time_reduction",
                properties={
                    "metric_type": "time_efficiency",
                    "baseline_minutes": time_metrics.get('baseline_minutes', 0),
                    "optimized_minutes": time_metrics.get('ai_assisted_minutes', 0),
                    "reduction_percentage": time_metrics.get('reduction_percentage', 0),
                    "measurement_unit": "minutes"
                }
            )
            entities.append(entity)

        return entities

    async def _create_semantic_relationships(
        self,
        guideline_entity: SemanticEntity,
        workflow_entities: List[SemanticEntity],
        agent_entities: List[SemanticEntity],
        quality_entities: List[SemanticEntity],
        performance_entities: List[SemanticEntity]
    ) -> List[SemanticRelationship]:
        """Create semantic relationships between entities"""

        relationships = []

        # Guideline REQUIRES workflow stages
        for workflow_entity in workflow_entities:
            rel = SemanticRelationship(
                id=f"rel_{uuid.uuid4().hex[:8]}",
                source_entity_id=guideline_entity.id,
                target_entity_id=workflow_entity.id,
                type=RelationType.REQUIRES,
                properties={"relationship_strength": 1.0},
                confidence=1.0
            )
            relationships.append(rel)

        # Workflow stages REQUIRE agent capabilities
        for workflow_entity in workflow_entities:
            for agent_entity in agent_entities:
                if self._workflow_requires_agent(workflow_entity, agent_entity):
                    rel = SemanticRelationship(
                        id=f"rel_{uuid.uuid4().hex[:8]}",
                        source_entity_id=workflow_entity.id,
                        target_entity_id=agent_entity.id,
                        type=RelationType.REQUIRES,
                        properties={"relationship_strength": 0.8},
                        confidence=0.8
                    )
                    relationships.append(rel)

        # Quality dimensions VALIDATE workflow outputs
        for quality_entity in quality_entities:
            for workflow_entity in workflow_entities:
                rel = SemanticRelationship(
                    id=f"rel_{uuid.uuid4().hex[:8]}",
                    source_entity_id=quality_entity.id,
                    target_entity_id=workflow_entity.id,
                    type=RelationType.VALIDATES,
                    properties={"validation_weight": quality_entity.properties.get("weight", 0.0)},
                    confidence=0.9
                )
                relationships.append(rel)

        # Performance metrics IMPROVE guideline
        for perf_entity in performance_entities:
            rel = SemanticRelationship(
                id=f"rel_{uuid.uuid4().hex[:8]}",
                source_entity_id=perf_entity.id,
                target_entity_id=guideline_entity.id,
                type=RelationType.IMPROVES,
                properties={"improvement_factor": perf_entity.properties.get("reduction_percentage", 0)},
                confidence=1.0
            )
            relationships.append(rel)

        return relationships

    async def _store_semantic_graph(
        self,
        entities: List[SemanticEntity],
        relationships: List[SemanticRelationship]
    ) -> str:
        """Store entities and relationships in graph memory"""

        try:
            # Store each entity with embeddings for semantic search
            for entity in entities:
                entity_data = {
                    "entity_id": entity.id,
                    "entity_type": entity.type.value,
                    "entity_name": entity.name,
                    "properties": entity.properties,
                    "created_at": entity.created_at.isoformat()
                }

                # Store in Mem0 with semantic search capability
                memory_id = self.knowledge_memory.add(
                    messages=f"Entity: {entity.name} - {json.dumps(entity.properties)}",
                    user_id=self.GUIDELINE_NAMESPACE,
                    metadata={
                        "type": "semantic_entity",
                        "entity_type": entity.type.value,
                        "entity_id": entity.id,
                        "properties": entity.properties
                    }
                )

                # Store relationships
                for relationship in relationships:
                    if relationship.source_entity_id == entity.id or relationship.target_entity_id == entity.id:
                        rel_data = {
                            "relationship_id": relationship.id,
                            "source_id": relationship.source_entity_id,
                            "target_id": relationship.target_entity_id,
                            "relationship_type": relationship.type.value,
                            "confidence": relationship.confidence,
                            "properties": relationship.properties
                        }

                        self.knowledge_memory.add(
                            messages=f"Relationship: {relationship.type.value} between {relationship.source_entity_id} and {relationship.target_entity_id}",
                            user_id=self.GUIDELINE_NAMESPACE,
                            metadata={
                                "type": "semantic_relationship",
                                "relationship_data": rel_data
                            }
                        )

            return f"Stored {len(entities)} entities and {len(relationships)} relationships"

        except Exception as e:
            print(f"Error storing semantic graph: {e}")
            return f"Error: {str(e)}"

    async def semantic_search_similar_patterns(
        self,
        query_properties: Dict[str, Any],
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """
        Find similar guideline patterns using semantic search
        """

        # Create search query from properties
        search_query = f"Domain: {query_properties.get('domain', '')} Task: {query_properties.get('task_type', '')} Complexity: {query_properties.get('complexity', '')}"

        # Search in semantic memory
        results = self.knowledge_memory.search(
            query=search_query,
            user_id=self.GUIDELINE_NAMESPACE,
            limit=limit
        )

        return results

    async def get_pattern_insights(
        self,
        domain: str,
        task_type: str
    ) -> Dict[str, Any]:
        """
        Get insights about patterns in specific domain/task combinations
        """

        # Search for similar patterns
        similar_patterns = await self.semantic_search_similar_patterns({
            "domain": domain,
            "task_type": task_type
        })

        # Analyze performance trends
        performance_data = []
        for pattern in similar_patterns:
            metadata = pattern.get('metadata', {})
            if metadata.get('type') == 'semantic_entity':
                properties = metadata.get('properties', {})
                if properties.get('time_reduction'):
                    performance_data.append(properties.get('time_reduction', 0))

        insights = {
            "similar_patterns_count": len(similar_patterns),
            "average_time_reduction": sum(performance_data) / len(performance_data) if performance_data else 0,
            "domain": domain,
            "task_type": task_type,
            "patterns": similar_patterns
        }

        return insights

    def _categorize_agent_capability(self, requirement: str) -> str:
        """Categorize agent capability by type"""
        requirement_lower = requirement.lower()

        if "context" in requirement_lower or "analyz" in requirement_lower:
            return "analysis"
        elif "generat" in requirement_lower or "creat" in requirement_lower:
            return "generation"
        elif "validat" in requirement_lower or "check" in requirement_lower:
            return "validation"
        elif "enhance" in requirement_lower or "improv" in requirement_lower:
            return "enhancement"
        elif "learn" in requirement_lower or "feedback" in requirement_lower:
            return "learning"
        elif "orchestrat" in requirement_lower or "coordinat" in requirement_lower:
            return "orchestration"
        else:
            return "general"

    def _workflow_requires_agent(
        self,
        workflow_entity: SemanticEntity,
        agent_entity: SemanticEntity
    ) -> bool:
        """Determine if workflow stage requires specific agent capability"""

        workflow_name = workflow_entity.name.lower()
        agent_category = self._categorize_agent_capability(agent_entity.name)

        # Simple mapping logic (could be more sophisticated)
        stage_agent_mapping = {
            "context": ["analysis"],
            "generation": ["generation"],
            "validation": ["validation"],
            "processing": ["generation", "analysis"]
        }

        for stage_keyword, required_agents in stage_agent_mapping.items():
            if stage_keyword in workflow_name and agent_category in required_agents:
                return True

        return False


# Integration with existing memory manager
class GuidelineMemoryExtension:
    """
    Extension to existing MemoryManager for guideline-specific storage
    """

    def __init__(self, memory_manager: MemoryManager):
        self.memory_manager = memory_manager
        self.knowledge_graph = GuidelineKnowledgeGraph(memory_manager)

    async def store_guideline_analysis_result(
        self,
        guideline_id: str,
        analysis_data: Dict[str, Any]
    ) -> str:
        """Store guideline analysis in both regular memory and knowledge graph"""

        # Store in regular memory system
        memory_id = await self.memory_manager.store_learning(
            agent_id="guideline_analyzer",
            pattern_id=guideline_id,
            input_data={"guideline_id": guideline_id},
            learned_pattern=analysis_data,
            confidence=0.9
        )

        # Store in knowledge graph for semantic queries
        graph_result = await self.knowledge_graph.store_guideline_analysis(
            guideline_id, analysis_data
        )

        return f"Stored in memory: {memory_id}, Graph: {graph_result}"

    async def find_similar_guidelines(
        self,
        properties: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Find similar guidelines using semantic search"""

        return await self.knowledge_graph.semantic_search_similar_patterns(properties)

    async def get_domain_insights(
        self,
        domain: str,
        task_type: str = None
    ) -> Dict[str, Any]:
        """Get insights about guideline patterns in domain"""

        return await self.knowledge_graph.get_pattern_insights(domain, task_type)
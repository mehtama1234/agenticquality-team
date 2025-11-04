"""
Unified Knowledge Graph Integration
Connects new guideline analysis learnings with existing operational knowledge graph
"""

from typing import Dict, Any, List, Optional
from dataclasses import dataclass
import pandas as pd
from pathlib import Path

from src.memory.guideline_knowledge_graph import GuidelineKnowledgeGraph, SemanticEntity, SemanticRelationship, EntityType, RelationType
from src.memory.memory_manager import MemoryManager


@dataclass
class ExistingKGEntity:
    """Entity from existing KnowledgeGraph.xlsx"""
    name: str
    description: str
    example: str
    key_data: str
    business_value: str
    priority: str


@dataclass
class ExistingKGRelationship:
    """Relationship from existing KnowledgeGraph.xlsx"""
    category: str
    relationship: str
    plain_english: str
    business_example: str
    business_purpose: str
    priority: str


class UnifiedKnowledgeIntegration:
    """
    Integrates new guideline analysis learnings with existing operational KG
    Creates bridges between pattern analysis and operational entities
    """

    def __init__(self, memory_manager: MemoryManager):
        self.memory_manager = memory_manager
        self.guideline_kg = GuidelineKnowledgeGraph(memory_manager)

        # Load existing KG structure
        self.existing_kg_path = "/home/anishehta/agenticquality-team/KnowledgeGraph.xlsx"
        self.existing_entities = {}
        self.existing_relationships = {}

        self._load_existing_kg()

    def _load_existing_kg(self):
        """Load existing knowledge graph from Excel"""
        try:
            sheets = pd.read_excel(self.existing_kg_path, sheet_name=None)

            # Load entities
            if 'Key Entities' in sheets:
                entities_df = sheets['Key Entities']
                for _, row in entities_df.iterrows():
                    if pd.notna(row['Entity Name']):
                        entity = ExistingKGEntity(
                            name=row['Entity Name'],
                            description=row.get('Description', ''),
                            example=row.get('Example', ''),
                            key_data=row.get('Key Data', ''),
                            business_value=row.get('Business Value', ''),
                            priority=row.get('Priority', '')
                        )
                        self.existing_entities[entity.name] = entity

            # Load relationships
            if 'Key Relationship' in sheets:
                rel_df = sheets['Key Relationship']
                for _, row in rel_df.iterrows():
                    if pd.notna(row['Relationship']):
                        relationship = ExistingKGRelationship(
                            category=row.get('Category', ''),
                            relationship=row['Relationship'],
                            plain_english=row.get('Plain English', ''),
                            business_example=row.get('Business Example', ''),
                            business_purpose=row.get('Business Purpose', ''),
                            priority=row.get('Priority', '')
                        )
                        self.existing_relationships[relationship.relationship] = relationship

        except Exception as e:
            print(f"Warning: Could not load existing KG: {e}")

    async def integrate_guideline_analysis_with_operational_kg(
        self,
        guideline_id: str,
        analysis_result: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Store guideline analysis AND create bridges to operational entities
        """

        # 1. Store in new semantic system
        semantic_storage = await self.guideline_kg.store_guideline_analysis(
            guideline_id, analysis_result
        )

        # 2. Create bridges to existing operational entities
        operational_bridges = await self._create_operational_bridges(
            guideline_id, analysis_result
        )

        # 3. Enhance existing entities with learning insights
        enhanced_entities = await self._enhance_existing_entities(
            analysis_result
        )

        return {
            "semantic_storage": semantic_storage,
            "operational_bridges": operational_bridges,
            "enhanced_entities": enhanced_entities,
            "integration_summary": f"Connected guideline {guideline_id} to {len(operational_bridges)} operational entities"
        }

    async def _create_operational_bridges(
        self,
        guideline_id: str,
        analysis_result: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """
        Create connections between new guideline learnings and existing operational entities
        """

        bridges = []

        # Bridge 1: Guideline Analysis → Annotation Guidelines (existing entity)
        if 'Annotation Guidelines' in self.existing_entities:
            bridge = {
                "bridge_type": "ENHANCES",
                "source": f"guideline_analysis_{guideline_id}",
                "target": "Annotation_Guidelines",
                "bridge_purpose": "Pattern analysis enhances guideline understanding",
                "learned_insights": {
                    "workflow_efficiency": analysis_result.get('performance_impact', {}).get('time_metrics', {}).get('reduction_percentage', 0),
                    "quality_improvement": analysis_result.get('performance_impact', {}).get('quality_metrics', {}).get('accuracy_improvement', 0),
                    "cost_impact": analysis_result.get('performance_impact', {}).get('business_metrics', {}).get('annual_savings_per_annotator', 0)
                },
                "operational_value": "Predict implementation success before deploying guideline"
            }
            bridges.append(bridge)

        # Bridge 2: Agent Requirements → AI Instances (existing entity)
        agent_requirements = analysis_result.get('agent_requirements', [])
        if agent_requirements and 'AI_Instance' in [e.replace(' ', '_') for e in self.existing_entities.keys()]:
            bridge = {
                "bridge_type": "SPECIFIES",
                "source": f"agent_capabilities_{guideline_id}",
                "target": "AI_Instance",
                "bridge_purpose": "Guideline analysis specifies required AI capabilities",
                "capability_mapping": {
                    "required_agents": len(agent_requirements),
                    "capability_types": [self._categorize_agent_capability(req) for req in agent_requirements],
                    "complexity_level": analysis_result.get('semantic_classification', {}).get('complexity', 'medium')
                },
                "operational_value": "Right-size AI resources for new guidelines"
            }
            bridges.append(bridge)

        # Bridge 3: Quality Framework → Quality Standards (existing entity)
        quality_framework = analysis_result.get('quality_framework', {})
        if quality_framework and 'Quality Standards' in self.existing_entities:
            bridge = {
                "bridge_type": "IMPLEMENTS",
                "source": f"quality_dimensions_{guideline_id}",
                "target": "Quality_Standards",
                "bridge_purpose": "Learned quality patterns implement existing standards",
                "quality_mapping": {
                    "dimensions": quality_framework.get('dimensions', []),
                    "thresholds": quality_framework.get('threshold_requirements', {}),
                    "measurement_methods": quality_framework.get('validation_methods', [])
                },
                "operational_value": "Automatically configure quality monitoring for new clients"
            }
            bridges.append(bridge)

        # Bridge 4: Performance Metrics → Business Requirements (existing entity)
        performance_impact = analysis_result.get('performance_impact', {})
        if performance_impact and 'Business Requirements' in self.existing_entities:
            bridge = {
                "bridge_type": "VALIDATES",
                "source": f"performance_metrics_{guideline_id}",
                "target": "Business_Requirements",
                "bridge_purpose": "Performance data validates business requirement feasibility",
                "validation_data": {
                    "time_reduction_achieved": performance_impact.get('time_metrics', {}).get('reduction_percentage', 0),
                    "quality_targets_met": performance_impact.get('quality_metrics', {}),
                    "cost_requirements_satisfied": performance_impact.get('business_metrics', {})
                },
                "operational_value": "Prove ROI delivery to clients with historical data"
            }
            bridges.append(bridge)

        # Store bridges in memory for future retrieval
        for bridge in bridges:
            await self._store_operational_bridge(bridge)

        return bridges

    async def _enhance_existing_entities(
        self,
        analysis_result: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """
        Add learning insights to existing operational entities
        """

        enhancements = []

        # Enhancement 1: Add efficiency insights to Annotation Guidelines
        if 'Annotation Guidelines' in self.existing_entities:
            enhancement = {
                "entity": "Annotation Guidelines",
                "enhancement_type": "performance_insights",
                "new_attributes": {
                    "expected_time_reduction": analysis_result.get('performance_impact', {}).get('time_metrics', {}).get('reduction_percentage', 0),
                    "optimal_agent_count": len(analysis_result.get('agent_requirements', [])),
                    "complexity_prediction": analysis_result.get('semantic_classification', {}).get('complexity', 'medium'),
                    "reuse_potential": "high" if analysis_result.get('performance_impact', {}).get('time_metrics', {}).get('reduction_percentage', 0) > 0.5 else "medium"
                },
                "business_value": "Predict guideline implementation success and resource requirements"
            }
            enhancements.append(enhancement)

        # Enhancement 2: Add capability insights to Team Members
        if 'Team_Member' in [e.replace(' ', '_') for e in self.existing_entities.keys()]:
            enhancement = {
                "entity": "Team Members",
                "enhancement_type": "skill_requirements",
                "new_attributes": {
                    "ai_assistance_level": 1 - analysis_result.get('performance_impact', {}).get('time_metrics', {}).get('reduction_percentage', 0),
                    "required_expertise": self._extract_human_expertise_requirements(analysis_result),
                    "training_complexity": analysis_result.get('semantic_classification', {}).get('complexity', 'medium'),
                    "productivity_multiplier": analysis_result.get('performance_impact', {}).get('business_metrics', {}).get('throughput_multiplier', 1.0)
                },
                "business_value": "Optimize team allocation and training for new guidelines"
            }
            enhancements.append(enhancement)

        return enhancements

    async def _store_operational_bridge(self, bridge: Dict[str, Any]):
        """Store operational bridge in memory system"""

        bridge_description = f"Operational Bridge: {bridge['source']} {bridge['bridge_type']} {bridge['target']} - {bridge['bridge_purpose']}"

        await self.memory_manager.store_learning(
            agent_id="operational_integrator",
            pattern_id=f"bridge_{bridge['source']}_{bridge['target']}",
            input_data={"bridge_type": bridge['bridge_type']},
            learned_pattern=bridge,
            confidence=0.9
        )

    def _categorize_agent_capability(self, requirement: str) -> str:
        """Categorize agent capability for operational mapping"""
        requirement_lower = requirement.lower()

        if "context" in requirement_lower or "analyz" in requirement_lower:
            return "analysis"
        elif "generat" in requirement_lower or "creat" in requirement_lower:
            return "generation"
        elif "validat" in requirement_lower or "quality" in requirement_lower:
            return "validation"
        elif "enhance" in requirement_lower or "improv" in requirement_lower:
            return "enhancement"
        elif "learn" in requirement_lower or "feedback" in requirement_lower:
            return "learning"
        elif "orchestrat" in requirement_lower or "coordinat" in requirement_lower:
            return "orchestration"
        else:
            return "general"

    def _extract_human_expertise_requirements(self, analysis_result: Dict[str, Any]) -> List[str]:
        """Extract what human expertise is still needed despite AI assistance"""

        complexity = analysis_result.get('semantic_classification', {}).get('complexity', 'medium')
        domain = analysis_result.get('semantic_classification', {}).get('domain', 'general')

        expertise_map = {
            "customer_service": ["communication_skills", "empathy", "escalation_handling"],
            "medical": ["clinical_knowledge", "regulatory_compliance", "patient_safety"],
            "legal": ["legal_reasoning", "compliance_review", "risk_assessment"],
            "financial": ["financial_analysis", "risk_management", "regulatory_knowledge"]
        }

        base_expertise = expertise_map.get(domain, ["domain_knowledge", "quality_judgment"])

        if complexity == "high":
            base_expertise.extend(["expert_review", "complex_reasoning", "edge_case_handling"])

        return base_expertise

    async def query_unified_knowledge(
        self,
        query_type: str,
        parameters: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Query across both new semantic analysis and existing operational KG
        """

        results = {
            "query_type": query_type,
            "parameters": parameters,
            "semantic_results": {},
            "operational_insights": {},
            "unified_recommendations": []
        }

        if query_type == "guideline_feasibility":
            # Query: "Can we handle this new guideline efficiently?"
            domain = parameters.get('domain')
            complexity = parameters.get('complexity')

            # Check semantic patterns
            similar_patterns = await self.guideline_kg.semantic_search_similar_patterns({
                "domain": domain,
                "complexity": complexity
            })

            results["semantic_results"] = {
                "similar_patterns_found": len(similar_patterns),
                "predicted_time_reduction": self._calculate_average_performance(similar_patterns, 'time_reduction'),
                "confidence": "high" if len(similar_patterns) > 3 else "medium"
            }

            # Check operational capacity
            results["operational_insights"] = {
                "ai_instances_available": "Query existing AI_Instance entities",
                "team_capacity": "Query Team_Member availability",
                "quality_standards_ready": "Check Quality_Standards compatibility"
            }

            # Unified recommendation
            if results["semantic_results"]["confidence"] == "high":
                results["unified_recommendations"].append(
                    f"High confidence: Similar {domain} guidelines achieved {results['semantic_results']['predicted_time_reduction']:.0%} time reduction"
                )
            else:
                results["unified_recommendations"].append(
                    f"Medium confidence: New domain requires pilot implementation"
                )

        elif query_type == "resource_optimization":
            # Query: "How should we allocate resources for maximum efficiency?"

            # Get performance data from semantic analysis
            domain_insights = await self.guideline_kg.get_pattern_insights(
                parameters.get('domain', ''),
                parameters.get('task_type', '')
            )

            results["semantic_results"] = domain_insights
            results["operational_insights"] = {
                "optimal_ai_allocation": f"Allocate {len(domain_insights.get('patterns', []))} AI instances based on historical patterns",
                "team_expertise_needed": self._extract_human_expertise_requirements({"semantic_classification": parameters}),
                "expected_throughput": f"{domain_insights.get('average_time_reduction', 0) * 100:.0f}% efficiency gain"
            }

        return results

    def _calculate_average_performance(self, patterns: List[Dict], metric: str) -> float:
        """Calculate average performance metric from pattern list"""
        if not patterns:
            return 0.0

        values = []
        for pattern in patterns:
            metadata = pattern.get('metadata', {})
            if metadata.get('type') == 'semantic_entity':
                properties = metadata.get('properties', {})
                if metric in properties:
                    values.append(properties[metric])

        return sum(values) / len(values) if values else 0.0

    async def generate_integration_report(self) -> Dict[str, Any]:
        """Generate report showing integration between semantic and operational KG"""

        return {
            "existing_kg_entities": len(self.existing_entities),
            "existing_kg_relationships": len(self.existing_relationships),
            "semantic_entities_stored": "Query from memory system",
            "operational_bridges_created": "Count from memory system",
            "integration_benefits": {
                "predictive_capacity": "Predict new guideline success before implementation",
                "resource_optimization": "Right-size AI and human resources based on patterns",
                "quality_assurance": "Auto-configure quality monitoring from learned patterns",
                "cost_prediction": "Estimate ROI based on historical performance data"
            },
            "unified_query_capabilities": [
                "guideline_feasibility - Can we handle this efficiently?",
                "resource_optimization - How should we allocate resources?",
                "quality_prediction - What quality can we expect?",
                "cost_estimation - What will this cost and save?"
            ]
        }


# API endpoint integration
async def create_unified_knowledge_service(memory_manager: MemoryManager) -> UnifiedKnowledgeIntegration:
    """Factory function to create unified knowledge service"""
    return UnifiedKnowledgeIntegration(memory_manager)
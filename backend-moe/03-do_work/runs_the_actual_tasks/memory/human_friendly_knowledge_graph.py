"""
Human-Friendly Knowledge Graph
Imports entities/relationships from KnowledgeGraph.xlsx with layman translations
Ensures all technical terms have everyday equivalents for end-user communication
"""

from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass, field
from datetime import datetime
import pandas as pd
import json

from src.memory.guideline_knowledge_graph import GuidelineKnowledgeGraph, SemanticEntity, EntityType, RelationType
from src.memory.memory_manager import MemoryManager


@dataclass
class LaymanTranslation:
    """Human-friendly translation for technical terms"""
    technical_name: str
    everyday_name: str
    simple_description: str
    real_world_analogy: str
    why_it_matters: str
    example_in_action: str


@dataclass
class HumanFriendlyEntity:
    """Entity with both technical and human-friendly representations"""
    # Technical details (from Excel)
    technical_name: str
    description: str
    key_data: str
    business_value: str
    priority: str

    # Human-friendly translations
    everyday_name: str
    simple_description: str
    real_world_analogy: str
    why_it_matters: str
    example_in_action: str

    # Additional metadata
    entity_id: str = None
    created_from_excel: bool = True


@dataclass
class HumanFriendlyRelationship:
    """Relationship with both technical and human-friendly representations"""
    # Technical details (from Excel)
    technical_name: str
    category: str
    plain_english: str
    business_example: str
    business_purpose: str
    priority: str

    # Human-friendly translations
    everyday_name: str
    simple_explanation: str
    common_example: str
    why_this_connection_matters: str


class HumanFriendlyKnowledgeGraph:
    """
    Knowledge graph that prioritizes human understanding
    Imports from Excel and adds layman translations for all entities/relationships
    """

    def __init__(self, memory_manager: MemoryManager):
        self.memory_manager = memory_manager
        self.excel_path = "/home/anishehta/agenticquality-team/KnowledgeGraph.xlsx"

        # Storage for human-friendly entities and relationships
        self.human_entities: Dict[str, HumanFriendlyEntity] = {}
        self.human_relationships: Dict[str, HumanFriendlyRelationship] = {}

        # Layman translation library
        self.layman_translator = self._initialize_layman_translations()

    def _initialize_layman_translations(self) -> Dict[str, LaymanTranslation]:
        """Create comprehensive layman translations for annotation domain"""

        return {
            "Annotation Guidelines": LaymanTranslation(
                technical_name="Annotation Guidelines",
                everyday_name="Work Instructions",
                simple_description="The rules and steps for doing annotation work correctly",
                real_world_analogy="Like a recipe that tells you exactly how to cook a dish",
                why_it_matters="Everyone follows the same rules so clients get consistent quality",
                example_in_action="Instructions that say 'Mark all emails as urgent if they contain the word emergency'"
            ),

            "Business Requirements": LaymanTranslation(
                technical_name="Business Requirements",
                everyday_name="Success Rules",
                simple_description="What the client needs to consider the work 'done right'",
                real_world_analogy="Like the grading criteria for a school assignment",
                why_it_matters="Tells us exactly what quality level the client expects",
                example_in_action="Client says 'We need 95% accuracy on medical diagnosis labels'"
            ),

            "Quality Standards": LaymanTranslation(
                technical_name="Quality Standards",
                everyday_name="Quality Scorecard",
                simple_description="How we measure if the work meets the client's expectations",
                real_world_analogy="Like a report card that shows grades for different subjects",
                why_it_matters="Ensures we deliver exactly what the client paid for",
                example_in_action="Check that email responses are professional (90%+) and complete (95%+)"
            ),

            "AI_Instance": LaymanTranslation(
                technical_name="AI Instance",
                everyday_name="Smart Assistant",
                simple_description="A digital helper that can do specific annotation tasks automatically",
                real_world_analogy="Like having a specialist who only does one type of work really well",
                why_it_matters="Makes annotation work faster and more consistent",
                example_in_action="AI that reads emails and automatically suggests professional responses"
            ),

            "Team_Member": LaymanTranslation(
                technical_name="Team Member",
                everyday_name="Human Expert",
                simple_description="A person who knows how to do the annotation work and can teach others",
                real_world_analogy="Like a skilled craftsperson who knows all the tricks of the trade",
                why_it_matters="Handles complex cases that AI can't do and trains the AI to get better",
                example_in_action="Experienced annotator who reviews tricky medical cases and fixes AI mistakes"
            ),

            "Work_Batch": LaymanTranslation(
                technical_name="Work Batch",
                everyday_name="Job Package",
                simple_description="A collection of related work items that come from the same client",
                real_world_analogy="Like a box of items that all need to be processed the same way",
                why_it_matters="Helps organize work efficiently and track progress for clients",
                example_in_action="1000 customer emails that all need professional responses by Friday"
            ),

            "Guideline_Version": LaymanTranslation(
                technical_name="Guideline Version",
                everyday_name="Rules Update",
                simple_description="A new version of the work instructions with changes or improvements",
                real_world_analogy="Like updating a recipe to make it taste better",
                why_it_matters="Keeps work instructions current as client needs change",
                example_in_action="Version 2.0 adds new rules for handling angry customer emails"
            ),

            "Quality_Metric": LaymanTranslation(
                technical_name="Quality Metric",
                everyday_name="Success Measurement",
                simple_description="A specific way to measure how well the work was done",
                real_world_analogy="Like using a thermometer to check if food is cooked properly",
                why_it_matters="Gives concrete proof that work meets client standards",
                example_in_action="Measure accuracy by checking if AI correctly identified 95% of urgent emails"
            ),

            "Domain_Expert": LaymanTranslation(
                technical_name="Domain Expert",
                everyday_name="Subject Matter Pro",
                simple_description="Someone who really understands the client's business area",
                real_world_analogy="Like a doctor who specializes in heart surgery",
                why_it_matters="Ensures work meets industry-specific standards and requirements",
                example_in_action="Medical expert who knows which symptoms are critical vs routine"
            ),

            "Workflow_Stage": LaymanTranslation(
                technical_name="Workflow Stage",
                everyday_name="Work Step",
                simple_description="One part of the process from start to finished work",
                real_world_analogy="Like one station on an assembly line",
                why_it_matters="Breaks complex work into manageable pieces",
                example_in_action="Step 1: Read email, Step 2: Write response, Step 3: Check quality"
            )
        }

    def load_excel_entities_with_layman_translations(self) -> Dict[str, Any]:
        """
        Load entities from Excel and add human-friendly translations
        """

        try:
            sheets = pd.read_excel(self.excel_path, sheet_name=None)

            if 'Key Entities' not in sheets:
                return {"error": "Key Entities sheet not found"}

            entities_df = sheets['Key Entities']
            loaded_count = 0

            for _, row in entities_df.iterrows():
                if pd.notna(row['Entity Name']):
                    entity_name = row['Entity Name']

                    # Get layman translation (create default if not exists)
                    translation = self.layman_translator.get(entity_name)
                    if not translation:
                        translation = self._create_default_translation(entity_name)

                    # Create human-friendly entity
                    human_entity = HumanFriendlyEntity(
                        technical_name=entity_name,
                        description=row.get('Description', ''),
                        key_data=row.get('Key Data', ''),
                        business_value=row.get('Business Value', ''),
                        priority=row.get('Priority', ''),

                        # Human-friendly fields
                        everyday_name=translation.everyday_name,
                        simple_description=translation.simple_description,
                        real_world_analogy=translation.real_world_analogy,
                        why_it_matters=translation.why_it_matters,
                        example_in_action=translation.example_in_action,

                        entity_id=f"entity_{entity_name.lower().replace(' ', '_')}"
                    )

                    self.human_entities[entity_name] = human_entity
                    loaded_count += 1

            return {
                "success": True,
                "entities_loaded": loaded_count,
                "human_friendly_entities": len(self.human_entities)
            }

        except Exception as e:
            return {"error": f"Failed to load Excel entities: {str(e)}"}

    def load_excel_relationships_with_layman_translations(self) -> Dict[str, Any]:
        """
        Load relationships from Excel and add human-friendly translations
        """

        try:
            sheets = pd.read_excel(self.excel_path, sheet_name=None)

            if 'Key Relationship' not in sheets:
                return {"error": "Key Relationship sheet not found"}

            relationships_df = sheets['Key Relationship']
            loaded_count = 0

            for _, row in relationships_df.iterrows():
                if pd.notna(row['Relationship']):
                    rel_name = row['Relationship']

                    # Create human-friendly relationship
                    human_relationship = HumanFriendlyRelationship(
                        technical_name=rel_name,
                        category=row.get('Category', ''),
                        plain_english=row.get('Plain English', ''),
                        business_example=row.get('Business Example', ''),
                        business_purpose=row.get('Business Purpose', ''),
                        priority=row.get('Priority', ''),

                        # Human-friendly translations
                        everyday_name=self._translate_relationship_name(rel_name),
                        simple_explanation=row.get('Plain English', ''),
                        common_example=self._create_simple_example(row.get('Business Example', '')),
                        why_this_connection_matters=row.get('Business Purpose', '')
                    )

                    self.human_relationships[rel_name] = human_relationship
                    loaded_count += 1

            return {
                "success": True,
                "relationships_loaded": loaded_count,
                "human_friendly_relationships": len(self.human_relationships)
            }

        except Exception as e:
            return {"error": f"Failed to load Excel relationships: {str(e)}"}

    async def store_human_friendly_knowledge_graph(self) -> Dict[str, Any]:
        """
        Store all entities and relationships in Mem0 with dual representation
        """

        # Load from Excel first
        entity_result = self.load_excel_entities_with_layman_translations()
        relationship_result = self.load_excel_relationships_with_layman_translations()

        if not entity_result.get('success') or not relationship_result.get('success'):
            return {
                "error": "Failed to load Excel data",
                "entity_result": entity_result,
                "relationship_result": relationship_result
            }

        # Store entities in memory with both technical and human representations
        stored_entities = []
        for entity_name, human_entity in self.human_entities.items():

            # Create rich entity data for storage
            entity_data = {
                "entity_type": "knowledge_graph_entity",
                "technical_name": human_entity.technical_name,
                "everyday_name": human_entity.everyday_name,
                "simple_description": human_entity.simple_description,
                "real_world_analogy": human_entity.real_world_analogy,
                "why_it_matters": human_entity.why_it_matters,
                "example_in_action": human_entity.example_in_action,
                "business_value": human_entity.business_value,
                "priority": human_entity.priority,
                "source": "excel_knowledge_graph"
            }

            # Store with semantic search capability
            memory_text = f"Entity: {human_entity.everyday_name} ({human_entity.technical_name}) - {human_entity.simple_description}. Example: {human_entity.example_in_action}"

            memory_id = self.memory_manager.memory.add(
                messages=memory_text,
                user_id="knowledge_graph_entities",
                metadata=entity_data
            )

            stored_entities.append({
                "entity_name": entity_name,
                "memory_id": memory_id,
                "everyday_name": human_entity.everyday_name
            })

        # Store relationships
        stored_relationships = []
        for rel_name, human_rel in self.human_relationships.items():

            rel_data = {
                "relationship_type": "knowledge_graph_relationship",
                "technical_name": human_rel.technical_name,
                "everyday_name": human_rel.everyday_name,
                "simple_explanation": human_rel.simple_explanation,
                "common_example": human_rel.common_example,
                "why_connection_matters": human_rel.why_this_connection_matters,
                "category": human_rel.category,
                "priority": human_rel.priority,
                "source": "excel_knowledge_graph"
            }

            memory_text = f"Relationship: {human_rel.everyday_name} ({human_rel.technical_name}) - {human_rel.simple_explanation}. Example: {human_rel.common_example}"

            memory_id = self.memory_manager.memory.add(
                messages=memory_text,
                user_id="knowledge_graph_relationships",
                metadata=rel_data
            )

            stored_relationships.append({
                "relationship_name": rel_name,
                "memory_id": memory_id,
                "everyday_name": human_rel.everyday_name
            })

        return {
            "success": True,
            "stored_entities": len(stored_entities),
            "stored_relationships": len(stored_relationships),
            "entity_details": stored_entities,
            "relationship_details": stored_relationships,
            "human_friendly_summary": self._create_human_friendly_summary()
        }

    def get_entity_in_everyday_language(self, technical_name: str) -> Dict[str, Any]:
        """
        Get entity description in everyday language for end-user display
        """

        if technical_name in self.human_entities:
            entity = self.human_entities[technical_name]
            return {
                "display_name": entity.everyday_name,
                "what_it_is": entity.simple_description,
                "like_in_real_life": entity.real_world_analogy,
                "why_important": entity.why_it_matters,
                "example": entity.example_in_action,
                "business_impact": entity.business_value
            }
        else:
            return {
                "display_name": technical_name.replace('_', ' ').title(),
                "what_it_is": "Part of the annotation system",
                "like_in_real_life": "A tool that helps with work",
                "why_important": "Helps deliver quality results",
                "example": "Used in annotation workflows",
                "business_impact": "Improves efficiency"
            }

    def get_relationship_in_everyday_language(self, technical_name: str) -> Dict[str, Any]:
        """
        Get relationship description in everyday language for end-user display
        """

        if technical_name in self.human_relationships:
            rel = self.human_relationships[technical_name]
            return {
                "connection_name": rel.everyday_name,
                "what_it_means": rel.simple_explanation,
                "example": rel.common_example,
                "why_this_matters": rel.why_this_connection_matters
            }
        else:
            return {
                "connection_name": technical_name.replace('_', ' ').title(),
                "what_it_means": "How things work together",
                "example": "One thing affects another",
                "why_this_matters": "Understanding connections improves results"
            }

    def _create_default_translation(self, entity_name: str) -> LaymanTranslation:
        """Create default human-friendly translation for unknown entities"""

        simplified_name = entity_name.replace('_', ' ').replace('AI', 'Smart').title()

        return LaymanTranslation(
            technical_name=entity_name,
            everyday_name=simplified_name,
            simple_description=f"Part of the annotation system that helps with {entity_name.lower()}",
            real_world_analogy="Like a specialized tool in a workshop",
            why_it_matters="Helps deliver quality annotation work",
            example_in_action=f"Used when processing {entity_name.lower()} tasks"
        )

    def _translate_relationship_name(self, rel_name: str) -> str:
        """Convert technical relationship names to everyday language"""

        translations = {
            "INCLUDES": "Contains",
            "PART_OF": "Belongs To",
            "REPLACES": "Updates",
            "REQUIRES": "Needs",
            "PRODUCES": "Creates",
            "VALIDATES": "Checks Quality Of",
            "MANAGES": "Is In Charge Of",
            "IMPLEMENTS": "Puts Into Action",
            "SUPPORTS": "Helps With"
        }

        return translations.get(rel_name, rel_name.replace('_', ' ').title())

    def _create_simple_example(self, business_example: str) -> str:
        """Simplify complex business examples for everyday understanding"""

        if len(business_example) > 100:
            # Extract the core concept
            if "INCLUDES" in business_example:
                return "Like a box that contains smaller items"
            elif "PART_OF" in business_example:
                return "Like being a member of a team"
            elif "REPLACES" in business_example:
                return "Like getting a newer version of software"
            else:
                return business_example[:100] + "..."

        return business_example

    def _create_human_friendly_summary(self) -> Dict[str, Any]:
        """Create summary for business users"""

        return {
            "what_we_stored": f"Knowledge about {len(self.human_entities)} different parts of annotation work",
            "how_they_connect": f"{len(self.human_relationships)} ways these parts work together",
            "everyday_examples": [
                f"{entity.everyday_name}: {entity.simple_description}"
                for entity in list(self.human_entities.values())[:5]
            ],
            "business_value": "Now we can explain annotation work in simple terms to anyone",
            "next_steps": "Use this knowledge to analyze new guidelines and predict success"
        }


# Example usage and testing
async def demo_human_friendly_knowledge_graph():
    """Demonstrate loading Excel knowledge with human translations"""

    from src.memory.memory_manager import MemoryManager

    print("🏗️ Loading Human-Friendly Knowledge Graph from Excel...")

    memory_manager = MemoryManager()
    human_kg = HumanFriendlyKnowledgeGraph(memory_manager)

    # Load and store knowledge with human translations
    result = await human_kg.store_human_friendly_knowledge_graph()

    print(f"✅ Loaded {result.get('stored_entities', 0)} entities and {result.get('stored_relationships', 0)} relationships")

    # Demo: Show how technical terms become human-friendly
    print("\n📋 TECHNICAL → EVERYDAY EXAMPLES:")

    test_entities = ["Annotation Guidelines", "AI_Instance", "Quality Standards"]
    for entity in test_entities:
        human_desc = human_kg.get_entity_in_everyday_language(entity)
        print(f"• {entity} → '{human_desc['display_name']}': {human_desc['what_it_is']}")

    return result


if __name__ == "__main__":
    import asyncio
    asyncio.run(demo_human_friendly_knowledge_graph())
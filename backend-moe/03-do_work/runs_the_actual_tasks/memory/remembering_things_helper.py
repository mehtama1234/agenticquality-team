"""
Remembering Things Helper - Helps Remember Important Stuff
=========================================================

This helper remembers important things that happened so we can learn
and get better over time. Uses everyday language throughout.

Instead of "MemoryManager" we call it "RememberingThingsHelper"
because that's what it actually does - helps remember things!
"""

from typing import Dict, Any, List, Optional
from datetime import datetime
import json
import asyncio
import logging

logger = logging.getLogger(__name__)


class MockRemembering:
    """Mock remembering for testing - pretends to remember things"""

    def __init__(self):
        self._things_we_remember = {}
        self._memory_counter = 0

    def remember_something(self, what_happened: str, who_it_was_for: str, **extra_info):
        """Remember something that happened"""
        self._memory_counter += 1
        memory_id = f"memory_{self._memory_counter}"
        self._things_we_remember[memory_id] = {
            "id": memory_id,
            "what_happened": what_happened,
            "who_it_was_for": who_it_was_for,
            "when_it_happened": datetime.now(),
            "extra_info": extra_info
        }
        return memory_id

    def find_similar_things(self, what_to_look_for: str, who_it_was_for: str, how_many: int = 10, **extra_filters):
        """Find similar things we remember"""
        results = []
        for memory_id, memory_data in self._things_we_remember.items():
            if memory_data["who_it_was_for"] == who_it_was_for:
                results.append({
                    "id": memory_id,
                    "what_we_remembered": memory_data["what_happened"],
                    "how_similar": 0.8,  # Mock similarity score
                    "when_it_happened": memory_data["when_it_happened"]
                })
        return results[:how_many]


class RememberingThingsHelper:
    """
    Helps remember important things using everyday language.

    Instead of technical "memory management", this helper:
    - Remembers what worked well and what didn't
    - Helps learn from past experiences
    - Stores knowledge in a way that's easy to understand
    - Uses clear everyday language throughout
    """

    def __init__(self, settings: Dict[str, Any] = None):
        self.settings = settings or {}
        self.use_real_memory = self.settings.get("use_real_memory_system", False)

        if self.use_real_memory:
            try:
                from mem0 import Memory
                self.memory_system = Memory(self.settings.get("memory_config", {}))
                logger.info("Using real memory system for remembering things")
            except ImportError:
                logger.warning("Real memory system not available, using mock memory")
                self.memory_system = MockRemembering()
        else:
            self.memory_system = MockRemembering()

        # Keep track of what we're remembering
        self.remembering_stats = {
            "things_we_remembered": 0,
            "times_we_found_useful_memories": 0,
            "people_we_remember_things_for": set(),
            "types_of_things_we_remember": set()
        }

    def remember_work_that_was_done(self, work_details: Dict[str, Any]) -> str:
        """
        Remember work that was completed so we can learn from it.

        Args:
            work_details: Dictionary with:
                - work_id: What we called this work
                - who_did_it: Person/people who did the work
                - what_they_did: Description of what was done
                - how_well_it_went: Quality score (0.0 to 1.0)
                - what_worked_well: List of things that went well
                - what_could_be_better: List of things that could improve
                - how_long_it_took: Time in minutes
                - work_type: What kind of work this was

        Returns:
            Memory ID for this remembered work
        """
        work_summary = self._create_work_summary(work_details)

        memory_id = self.memory_system.remember_something(
            what_happened=work_summary,
            who_it_was_for=work_details.get("who_did_it", "unknown"),
            work_type=work_details.get("work_type", "general"),
            quality_score=work_details.get("how_well_it_went", 0.5),
            time_taken=work_details.get("how_long_it_took", 0),
            timestamp=datetime.now().isoformat()
        )

        # Update our stats
        self.remembering_stats["things_we_remembered"] += 1
        self.remembering_stats["people_we_remember_things_for"].add(work_details.get("who_did_it", "unknown"))
        self.remembering_stats["types_of_things_we_remember"].add(work_details.get("work_type", "general"))

        logger.info(f"Remembered work: {work_details.get('work_id', 'unknown')} (quality: {work_details.get('how_well_it_went', 0.5):.1%})")
        return memory_id

    def remember_person_performance(self, person_id: str, performance_details: Dict[str, Any]) -> str:
        """
        Remember how well someone performed on work.

        Args:
            person_id: Who this is about
            performance_details: Dictionary with:
                - work_type: What kind of work they did
                - quality_score: How well they did (0.0 to 1.0)
                - speed_score: How fast they were (0.0 to 1.0)
                - what_they_were_good_at: List of strengths
                - what_they_struggled_with: List of areas for improvement
                - would_recommend_for: List of work types to recommend for

        Returns:
            Memory ID for this performance record
        """
        performance_summary = self._create_performance_summary(person_id, performance_details)

        memory_id = self.memory_system.remember_something(
            what_happened=performance_summary,
            who_it_was_for=person_id,
            memory_type="performance",
            work_type=performance_details.get("work_type", "general"),
            quality_score=performance_details.get("quality_score", 0.5),
            speed_score=performance_details.get("speed_score", 0.5)
        )

        self.remembering_stats["things_we_remembered"] += 1
        self.remembering_stats["people_we_remember_things_for"].add(person_id)

        logger.info(f"Remembered performance for {person_id} on {performance_details.get('work_type', 'general')} work")
        return memory_id

    def remember_what_we_learned(self, learning_details: Dict[str, Any]) -> str:
        """
        Remember insights and patterns we discovered.

        Args:
            learning_details: Dictionary with:
                - what_we_learned: Main insight or pattern
                - about_what: What domain/area this applies to
                - confidence_level: How sure we are (0.0 to 1.0)
                - supporting_evidence: List of evidence supporting this learning
                - when_to_apply: When this learning is relevant

        Returns:
            Memory ID for this learning
        """
        learning_summary = f"We learned: {learning_details.get('what_we_learned', 'Unknown learning')}"

        if learning_details.get("supporting_evidence"):
            evidence = ", ".join(learning_details["supporting_evidence"][:3])  # Top 3 pieces
            learning_summary += f" Evidence: {evidence}"

        memory_id = self.memory_system.remember_something(
            what_happened=learning_summary,
            who_it_was_for="system_learning",
            memory_type="insight",
            domain=learning_details.get("about_what", "general"),
            confidence=learning_details.get("confidence_level", 0.5),
            application_context=learning_details.get("when_to_apply", "general")
        )

        self.remembering_stats["things_we_remembered"] += 1
        self.remembering_stats["types_of_things_we_remember"].add("learning")

        logger.info(f"Remembered learning: {learning_details.get('what_we_learned', 'Unknown')[:50]}...")
        return memory_id

    def find_similar_work_experiences(self, work_type: str, person_id: Optional[str] = None, how_many: int = 10) -> List[Dict[str, Any]]:
        """
        Find similar work experiences to learn from.

        Args:
            work_type: What kind of work to look for
            person_id: Specific person to look for (optional)
            how_many: Maximum number of experiences to return

        Returns:
            List of similar work experiences with everyday language descriptions
        """
        search_query = f"work experiences with {work_type}"
        if person_id:
            search_query += f" for {person_id}"

        search_target = person_id if person_id else "any_person"

        similar_experiences = self.memory_system.find_similar_things(
            what_to_look_for=search_query,
            who_it_was_for=search_target,
            how_many=how_many,
            work_type=work_type
        )

        if similar_experiences:
            self.remembering_stats["times_we_found_useful_memories"] += 1

        # Convert to everyday language format
        formatted_experiences = []
        for experience in similar_experiences:
            formatted_experiences.append({
                "what_happened": experience.get("what_we_remembered", "Unknown experience"),
                "how_similar": experience.get("how_similar", 0.0),
                "when_it_happened": experience.get("when_it_happened", "Unknown time"),
                "memory_id": experience.get("id", "unknown_id")
            })

        logger.info(f"Found {len(formatted_experiences)} similar experiences for {work_type} work")
        return formatted_experiences

    def find_what_we_learned_about(self, topic: str, how_many: int = 5) -> List[Dict[str, Any]]:
        """
        Find insights and learnings about a specific topic.

        Args:
            topic: What topic to find learnings about
            how_many: Maximum number of learnings to return

        Returns:
            List of learnings with everyday language descriptions
        """
        insights = self.memory_system.find_similar_things(
            what_to_look_for=f"learnings about {topic}",
            who_it_was_for="system_learning",
            how_many=how_many,
            domain=topic
        )

        formatted_insights = []
        for insight in insights:
            formatted_insights.append({
                "what_we_learned": insight.get("what_we_remembered", "Unknown learning"),
                "how_relevant": insight.get("how_similar", 0.0),
                "when_we_learned_it": insight.get("when_it_happened", "Unknown time")
            })

        logger.info(f"Found {len(formatted_insights)} learnings about {topic}")
        return formatted_insights

    def get_person_history(self, person_id: str, how_many: int = 20) -> Dict[str, Any]:
        """
        Get the complete history of what we remember about a person.

        Args:
            person_id: Person to get history for
            how_many: Maximum number of memories to return

        Returns:
            Dictionary with person's work history in everyday language
        """
        person_memories = self.memory_system.find_similar_things(
            what_to_look_for=f"all experiences for {person_id}",
            who_it_was_for=person_id,
            how_many=how_many
        )

        # Organize by type
        work_history = {
            "person_id": person_id,
            "total_memories": len(person_memories),
            "work_experiences": [],
            "performance_records": [],
            "summary": ""
        }

        for memory in person_memories:
            memory_data = {
                "what_happened": memory.get("what_we_remembered", "Unknown"),
                "when_it_happened": memory.get("when_it_happened", "Unknown time"),
                "how_relevant": memory.get("how_similar", 0.0)
            }

            # Categorize based on content (simple heuristic)
            if "performance" in memory.get("what_we_remembered", "").lower():
                work_history["performance_records"].append(memory_data)
            else:
                work_history["work_experiences"].append(memory_data)

        # Generate summary
        if work_history["total_memories"] > 0:
            work_history["summary"] = f"We remember {work_history['total_memories']} things about {person_id}, including {len(work_history['work_experiences'])} work experiences and {len(work_history['performance_records'])} performance records."
        else:
            work_history["summary"] = f"We don't remember anything about {person_id} yet."

        logger.info(f"Retrieved history for {person_id}: {work_history['total_memories']} memories")
        return work_history

    def _create_work_summary(self, work_details: Dict[str, Any]) -> str:
        """Create human-readable summary of work that was done"""
        work_id = work_details.get("work_id", "unknown work")
        who_did_it = work_details.get("who_did_it", "unknown person")
        quality = work_details.get("how_well_it_went", 0.5)
        time_taken = work_details.get("how_long_it_took", 0)

        summary = f"{who_did_it} completed {work_id} with {quality:.1%} quality in {time_taken} minutes."

        if work_details.get("what_worked_well"):
            good_things = ", ".join(work_details["what_worked_well"][:2])  # Top 2
            summary += f" What worked well: {good_things}."

        if work_details.get("what_could_be_better"):
            improvements = ", ".join(work_details["what_could_be_better"][:2])  # Top 2
            summary += f" What could be better: {improvements}."

        return summary

    def _create_performance_summary(self, person_id: str, performance_details: Dict[str, Any]) -> str:
        """Create human-readable summary of performance"""
        work_type = performance_details.get("work_type", "general work")
        quality = performance_details.get("quality_score", 0.5)
        speed = performance_details.get("speed_score", 0.5)

        summary = f"{person_id} performed {work_type} with {quality:.1%} quality and {speed:.1%} speed."

        if performance_details.get("what_they_were_good_at"):
            strengths = ", ".join(performance_details["what_they_were_good_at"][:2])
            summary += f" Strengths: {strengths}."

        if performance_details.get("what_they_struggled_with"):
            struggles = ", ".join(performance_details["what_they_struggled_with"][:2])
            summary += f" Areas for improvement: {struggles}."

        return summary

    def get_remembering_stats(self) -> Dict[str, Any]:
        """Get statistics about what we've been remembering"""
        return {
            "things_we_remembered": self.remembering_stats["things_we_remembered"],
            "times_we_found_useful_memories": self.remembering_stats["times_we_found_useful_memories"],
            "number_of_people_we_remember": len(self.remembering_stats["people_we_remember_things_for"]),
            "types_of_things_we_remember": list(self.remembering_stats["types_of_things_we_remember"]),
            "memory_system_type": "real" if self.use_real_memory else "mock"
        }

    def clear_memories_for_person(self, person_id: str) -> int:
        """Clear all memories for a specific person (for privacy/GDPR compliance)"""
        # This would need to be implemented in the actual memory system
        logger.info(f"Request to clear memories for {person_id}")
        return 0  # Return number of memories cleared

    def get_memory_summary(self) -> str:
        """Get a human-readable summary of everything we remember"""
        stats = self.get_remembering_stats()

        summary = f"We remember {stats['things_we_remembered']} things about "
        summary += f"{stats['number_of_people_we_remember']} people. "

        if stats['types_of_things_we_remember']:
            types = ", ".join(stats['types_of_things_we_remember'])
            summary += f"We remember these types of things: {types}. "

        summary += f"We've found useful memories {stats['times_we_found_useful_memories']} times."

        return summary


# For backward compatibility - redirect old imports
MemoryManager = RememberingThingsHelper  # Old name → New name
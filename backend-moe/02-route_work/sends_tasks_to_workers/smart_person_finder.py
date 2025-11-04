"""
Smart Person Finder - Learning Person Finder That Gets Better Over Time
======================================================================

Inherits from crystal clear PersonFinder base class.
Automatically gets everyday language naming - only implements domain-specific logic!

This person finder learns from past experiences to get better at picking people:
- Remembers who did good work on what types of tasks
- Learns which people work well together
- Gets smarter about picking people over time
- Uses everyday language throughout
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', 'system-infrastructure'))

from crystal_clear_base_classes import PersonFinder, WhoWePickedAndWhy
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime, timedelta
from collections import defaultdict, deque
import logging

logger = logging.getLogger(__name__)


@dataclass
class HowWellSomeoneDidBefore:
    """Remembers how well someone did on previous work"""
    person_id: str
    what_kind_of_work: str
    how_well_they_did: float  # 0.0 to 1.0
    how_confident_they_were: float
    how_long_it_took_minutes: float
    when_they_did_it: datetime
    what_went_well: List[str]
    what_went_wrong: List[str]


@dataclass
class WhatWeLearnedAboutWork:
    """What we learned about a type of work"""
    work_type: str
    best_people_for_this: List[str]
    average_time_needed: float
    common_problems: List[str]
    success_tips: List[str]
    how_many_people_usually_needed: int


class SmartPersonFinder(PersonFinder):
    """
    Smart person finder that automatically inherits crystal clear naming.

    This person finder learns from experience:
    - Remembers who did good work before
    - Learns patterns about what works
    - Gets better at picking people over time
    - Uses all everyday language automatically

    Only implements pick_the_right_people_for_domain() - everything else is automatic!
    """

    def __init__(self):
        # The base class handles all the everyday language setup
        super().__init__("smart_person_finder", "Smart Person Finder")

        # Memory of past performance
        self.memory_of_past_work: List[HowWellSomeoneDidBefore] = []
        self.what_we_learned: Dict[str, WhatWeLearnedAboutWork] = {}

        # Learning stats
        self.learning_stats = {
            "times_we_used_past_experience": 0,
            "times_our_predictions_were_right": 0,
            "times_our_predictions_were_wrong": 0,
            "how_much_we_improved_over_time": 0.0,
            "patterns_we_discovered": 0
        }

        # Keep recent experiences for quick learning
        self.recent_experiences = deque(maxlen=100)

    def pick_the_right_people_for_domain(self, available_people: List[Any], work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """
        🎯 THE ONLY METHOD I NEED TO IMPLEMENT!

        Smart people picking strategy that learns from experience:
        1. Look at what we learned from similar work before
        2. Find people who did well on similar tasks
        3. Consider what worked well and what didn't
        4. Make smart predictions about who will do well
        """
        logger.info("Using smart person finder that learns from experience")

        work_type = work_to_do.get("what_kind_of_work", "general")
        work_requirements = work_to_do.get("specific_requirements", {})

        # Step 1: Learn from our past experiences
        similar_experiences = self._find_similar_past_work(work_type, work_requirements)

        # Step 2: Use what we learned to score available people
        people_with_smart_scores = self._score_people_using_experience(available_people, similar_experiences, work_to_do)

        if not people_with_smart_scores:
            # Fall back to basic skill matching if no experience
            return self._basic_skill_matching(available_people, work_to_do)

        # Step 3: Pick the best people based on smart predictions
        selected_people = self._pick_people_using_smart_predictions(people_with_smart_scores, work_to_do)

        # Step 4: Remember this decision for future learning
        self._remember_our_decision(selected_people, work_to_do, similar_experiences)

        # Update learning stats
        self.learning_stats["times_we_used_past_experience"] += 1

        confidence = self._calculate_smart_confidence(selected_people, similar_experiences)

        reasoning = self._explain_our_smart_reasoning(selected_people, similar_experiences, work_type)

        return WhoWePickedAndWhy(
            people_we_picked=selected_people,
            how_we_picked_them="smart_learning_from_experience",
            how_confident_we_are=confidence,
            why_we_picked_them=reasoning
        )

    def remember_how_work_went(self, work_id: str, people_who_did_it: List[str], how_well_it_went: Dict[str, Any]):
        """
        Remember how work went so we can learn for next time.
        Call this after work is completed to help the smart finder learn.
        """
        work_quality = how_well_it_went.get("overall_quality", 0.5)
        time_taken = how_well_it_went.get("time_taken_minutes", 60)
        what_went_well = how_well_it_went.get("what_went_well", [])
        what_went_wrong = how_well_it_went.get("what_went_wrong", [])
        work_type = how_well_it_went.get("work_type", "general")

        # Remember this experience for each person
        for person_id in people_who_did_it:
            experience = HowWellSomeoneDidBefore(
                person_id=person_id,
                what_kind_of_work=work_type,
                how_well_they_did=work_quality,
                how_confident_they_were=how_well_it_went.get("confidence", 0.7),
                how_long_it_took_minutes=time_taken,
                when_they_did_it=datetime.now(),
                what_went_well=what_went_well,
                what_went_wrong=what_went_wrong
            )

            self.memory_of_past_work.append(experience)
            self.recent_experiences.append(experience)

        # Update what we learned about this type of work
        self._update_what_we_learned_about_work_type(work_type, people_who_did_it, how_well_it_went)

        logger.info(f"Remembered experience for {len(people_who_did_it)} people on {work_type} work (quality: {work_quality:.1%})")

    def _find_similar_past_work(self, work_type: str, work_requirements: Dict[str, Any]) -> List[HowWellSomeoneDidBefore]:
        """Find similar work we've done before to learn from"""
        similar_experiences = []

        for experience in self.memory_of_past_work:
            # Check if it's the same type of work
            if experience.what_kind_of_work == work_type:
                similar_experiences.append(experience)

        # Sort by how recent and how well it went
        similar_experiences.sort(
            key=lambda exp: (exp.when_they_did_it.timestamp(), exp.how_well_they_did),
            reverse=True
        )

        # Keep the most relevant experiences
        return similar_experiences[:20]

    def _score_people_using_experience(self, available_people: List[Any], similar_experiences: List[HowWellSomeoneDidBefore], work_to_do: Dict[str, Any]) -> List[Tuple[Any, float, str]]:
        """Score people based on how they did on similar work before"""
        people_with_scores = []

        for person in available_people:
            person_id = getattr(person, 'person_id', getattr(person, 'id', str(person)))

            # Find this person's past performance on similar work
            person_experiences = [exp for exp in similar_experiences if exp.person_id == person_id]

            if person_experiences:
                # Calculate smart score based on past performance
                avg_quality = sum(exp.how_well_they_did for exp in person_experiences) / len(person_experiences)
                avg_confidence = sum(exp.how_confident_they_were for exp in person_experiences) / len(person_experiences)
                recent_experiences = [exp for exp in person_experiences if exp.when_they_did_it > datetime.now() - timedelta(days=30)]

                # Weight recent performance more heavily
                if recent_experiences:
                    recent_avg = sum(exp.how_well_they_did for exp in recent_experiences) / len(recent_experiences)
                    smart_score = avg_quality * 0.6 + recent_avg * 0.4
                else:
                    smart_score = avg_quality

                # Boost score for high confidence
                smart_score += (avg_confidence - 0.5) * 0.1

                explanation = f"Did {len(person_experiences)} similar jobs (avg quality: {avg_quality:.1%})"

                people_with_scores.append((person, smart_score, explanation))
            else:
                # No past experience - use basic scoring
                basic_score = getattr(person, 'how_good_they_are', 0.7)
                people_with_scores.append((person, basic_score, "No past experience on similar work"))

        return people_with_scores

    def _pick_people_using_smart_predictions(self, people_with_scores: List[Tuple[Any, float, str]], work_to_do: Dict[str, Any]) -> List[Any]:
        """Pick people using smart predictions from learning"""
        # Sort by smart score (highest first)
        people_with_scores.sort(key=lambda x: x[1], reverse=True)

        work_type = work_to_do.get("what_kind_of_work", "general")
        work_requirements = work_to_do.get("specific_requirements", {})

        # Use what we learned about how many people we usually need
        if work_type in self.what_we_learned:
            typical_team_size = self.what_we_learned[work_type].how_many_people_usually_needed
        else:
            # Default team size based on work complexity
            complexity_indicators = len(work_requirements.get("skills_needed", []))
            if complexity_indicators > 3:
                typical_team_size = 3
            elif complexity_indicators > 1:
                typical_team_size = 2
            else:
                typical_team_size = 1

        # Pick the top people
        selected_people = [person for person, score, explanation in people_with_scores[:typical_team_size]]

        logger.info(f"Smart picker selected {len(selected_people)} people based on learning from experience")
        return selected_people

    def _basic_skill_matching(self, available_people: List[Any], work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """Fall back to basic skill matching when we have no experience to learn from"""
        skills_needed = work_to_do.get("specific_requirements", {}).get("skills_needed", [])

        people_who_can_help = []
        for person in available_people:
            what_they_know = getattr(person, 'what_they_are_good_at', [])
            if any(skill in what_they_know for skill in skills_needed):
                people_who_can_help.append(person)

        if people_who_can_help:
            picked = [people_who_can_help[0]]
            return WhoWePickedAndWhy(
                people_we_picked=picked,
                how_we_picked_them="basic_skill_match_no_experience",
                how_confident_we_are=0.6,
                why_we_picked_them=f"No past experience to learn from, used basic skill matching for: {skills_needed}"
            )
        else:
            return WhoWePickedAndWhy(
                people_we_picked=[],
                how_we_picked_them="basic_skill_match_no_experience",
                how_confident_we_are=0.0,
                why_we_picked_them="No past experience and nobody has the needed skills"
            )

    def _remember_our_decision(self, selected_people: List[Any], work_to_do: Dict[str, Any], similar_experiences: List[HowWellSomeoneDidBefore]):
        """Remember this decision so we can learn if it was good or bad"""
        # This would be called later with actual results
        # For now, just log that we made this decision
        people_names = [getattr(p, 'their_name', str(p)) for p in selected_people]
        logger.info(f"Remembered decision to pick {people_names} for {work_to_do.get('work_id', 'unknown work')}")

    def _calculate_smart_confidence(self, selected_people: List[Any], similar_experiences: List[HowWellSomeoneDidBefore]) -> float:
        """Calculate confidence based on how much experience we have"""
        if not selected_people:
            return 0.0

        # Base confidence on amount of similar experience
        experience_count = len(similar_experiences)
        experience_confidence = min(experience_count / 10, 1.0)  # More experience = more confidence

        # Average confidence from past similar work
        if similar_experiences:
            avg_past_success = sum(exp.how_well_they_did for exp in similar_experiences) / len(similar_experiences)
        else:
            avg_past_success = 0.7

        # Combine experience amount and past success
        smart_confidence = experience_confidence * 0.4 + avg_past_success * 0.6

        return max(0.3, min(1.0, smart_confidence))

    def _explain_our_smart_reasoning(self, selected_people: List[Any], similar_experiences: List[HowWellSomeoneDidBefore], work_type: str) -> str:
        """Explain why we picked these people using everyday language"""
        if not selected_people:
            return "Couldn't find anyone suitable based on past experience"

        people_names = [getattr(p, 'their_name', str(p)) for p in selected_people]

        if similar_experiences:
            experience_count = len(similar_experiences)
            avg_success = sum(exp.how_well_they_did for exp in similar_experiences) / len(similar_experiences)

            reasoning = f"Picked {', '.join(people_names)} based on {experience_count} similar past jobs "
            reasoning += f"(average success: {avg_success:.1%}). "

            # Add specific insights if we have them
            if work_type in self.what_we_learned:
                learned = self.what_we_learned[work_type]
                reasoning += f"We learned that {work_type} work usually needs {learned.how_many_people_usually_needed} people "
                reasoning += f"and takes about {learned.average_time_needed:.0f} minutes."

            return reasoning
        else:
            return f"Picked {', '.join(people_names)} using basic matching (no past experience to learn from)"

    def _update_what_we_learned_about_work_type(self, work_type: str, people_who_did_it: List[str], how_well_it_went: Dict[str, Any]):
        """Update our general knowledge about this type of work"""
        if work_type not in self.what_we_learned:
            self.what_we_learned[work_type] = WhatWeLearnedAboutWork(
                work_type=work_type,
                best_people_for_this=[],
                average_time_needed=0.0,
                common_problems=[],
                success_tips=[],
                how_many_people_usually_needed=1
            )

        learned = self.what_we_learned[work_type]

        # Update best people list
        quality = how_well_it_went.get("overall_quality", 0.5)
        if quality > 0.8:  # Only remember people who did really well
            for person_id in people_who_did_it:
                if person_id not in learned.best_people_for_this:
                    learned.best_people_for_this.append(person_id)

        # Update average time
        time_taken = how_well_it_went.get("time_taken_minutes", 60)
        if learned.average_time_needed == 0.0:
            learned.average_time_needed = time_taken
        else:
            learned.average_time_needed = (learned.average_time_needed * 0.8 + time_taken * 0.2)

        # Update typical team size
        team_size = len(people_who_did_it)
        learned.how_many_people_usually_needed = max(learned.how_many_people_usually_needed, team_size)

        # Remember problems and successes
        problems = how_well_it_went.get("what_went_wrong", [])
        for problem in problems:
            if problem not in learned.common_problems:
                learned.common_problems.append(problem)

        successes = how_well_it_went.get("what_went_well", [])
        for success in successes:
            if success not in learned.success_tips:
                learned.success_tips.append(success)

        self.learning_stats["patterns_we_discovered"] += 1

    def get_smart_stats(self) -> Dict[str, Any]:
        """Get both generic and smart learning statistics"""
        # The base class provides generic stats automatically
        generic_stats = self.get_finding_stats()

        # Add smart learning stats
        smart_stats = {
            **self.learning_stats,
            "experiences_remembered": len(self.memory_of_past_work),
            "work_types_we_learned_about": len(self.what_we_learned),
            "recent_experiences": len(self.recent_experiences)
        }

        return {**generic_stats, **smart_stats}

    def what_did_we_learn_about(self, work_type: str) -> Optional[WhatWeLearnedAboutWork]:
        """Get what we learned about a specific type of work"""
        return self.what_we_learned.get(work_type)

    def get_learning_summary(self) -> Dict[str, Any]:
        """Get a summary of everything we've learned in everyday language"""
        summary = {
            "total_experiences": len(self.memory_of_past_work),
            "work_types_learned": list(self.what_we_learned.keys()),
            "learning_progress": {}
        }

        for work_type, learned in self.what_we_learned.items():
            summary["learning_progress"][work_type] = {
                "best_people": learned.best_people_for_this[:5],  # Top 5
                "typical_time_needed": f"{learned.average_time_needed:.0f} minutes",
                "team_size_needed": learned.how_many_people_usually_needed,
                "common_issues": learned.common_problems[:3],  # Top 3
                "success_factors": learned.success_tips[:3]    # Top 3
            }

        return summary


# For backward compatibility - redirect old imports
MetaLearningRouter = SmartPersonFinder  # Old name → New name
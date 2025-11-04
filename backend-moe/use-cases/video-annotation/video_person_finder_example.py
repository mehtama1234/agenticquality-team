"""
Video Person Finder - Example of Automatic Crystal Clear Naming
==============================================================

This example shows how use-case implementors can inherit from the
crystal clear base classes and automatically get everyday language naming.

YOU ONLY NEED TO IMPLEMENT ONE METHOD!
Everything else (stats, validation, naming) is automatic!
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', 'system-infrastructure'))

from crystal_clear_base_classes import PersonFinder, WhoWePickedAndWhy
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)


class VideoPersonFinder(PersonFinder):
    """
    Video person finder that automatically inherits crystal clear naming.

    Notice how I ONLY need to implement one method - everything else is automatic!
    """

    def __init__(self):
        # The base class handles all the everyday language setup
        super().__init__("video_person_finder", "Video Person Finder")

        # I can add my own video-specific stats if I want
        self.video_stats = {
            "video_work_assigned": 0,
            "complex_video_work": 0,
            "simple_video_work": 0
        }

    def pick_the_right_people_for_domain(self, available_people: List[Any], work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """
        🎯 THE ONLY METHOD I NEED TO IMPLEMENT!

        All the everyday language naming, stats tracking, validation, etc.
        is handled automatically by the base class!
        """
        logger.info("Looking for people good at video work")

        # Get video-specific requirements
        work_requirements = work_to_do.get("specific_requirements", {})
        video_format = work_requirements.get("video_format", "mp4")
        what_to_look_for = work_requirements.get("what_to_look_for", [])
        how_accurate_needed = work_requirements.get("how_accurate_it_needs_to_be", 0.8)

        # Step 1: Find people who are good at video work
        video_people = []
        for person in available_people:
            what_they_know = getattr(person, 'what_they_are_good_at', [])
            video_experience = getattr(person, 'video_experience', False)

            # Check if they're good at video stuff
            good_at_video = any(skill in what_they_know for skill in [
                "analyzing_videos", "video_annotation", "object_detection",
                "video_analysis", "computer_vision"
            ])

            if good_at_video or video_experience:
                video_people.append(person)

        if not video_people:
            return WhoWePickedAndWhy(
                people_we_picked=[],
                how_we_picked_them="video_experience_filter",
                how_confident_we_are=0.0,
                why_we_picked_them="No people found who are good at video work"
            )

        # Step 2: Figure out how complex this video work is
        complexity = self._figure_out_video_complexity(work_to_do)

        # Step 3: Pick the best people based on video skills
        best_video_people = self._pick_best_video_people(video_people, complexity, how_accurate_needed)

        # Update my video-specific stats
        self.video_stats["video_work_assigned"] += 1
        if complexity == "complex":
            self.video_stats["complex_video_work"] += 1
        else:
            self.video_stats["simple_video_work"] += 1

        # Calculate how confident I am
        confidence = self._calculate_video_confidence(best_video_people, complexity)

        return WhoWePickedAndWhy(
            people_we_picked=best_video_people,
            how_we_picked_them="video_expertise_matching",
            how_confident_we_are=confidence,
            why_we_picked_them=f"Found {len(best_video_people)} people good at video work (complexity: {complexity})"
        )

    def _figure_out_video_complexity(self, work_to_do: Dict[str, Any]) -> str:
        """Helper method to figure out if video work is simple or complex"""
        requirements = work_to_do.get("specific_requirements", {})

        # Look at various factors
        what_to_look_for = requirements.get("what_to_look_for", [])
        video_length = requirements.get("video_length_minutes", 10)
        accuracy_needed = requirements.get("how_accurate_it_needs_to_be", 0.8)

        complexity_score = 0

        # More things to look for = more complex
        if len(what_to_look_for) > 3:
            complexity_score += 1

        # Longer videos = more complex
        if video_length > 30:
            complexity_score += 1

        # Higher accuracy needed = more complex
        if accuracy_needed > 0.9:
            complexity_score += 1

        return "complex" if complexity_score >= 2 else "simple"

    def _pick_best_video_people(self, video_people: List[Any], complexity: str, accuracy_needed: float) -> List[Any]:
        """Helper method to pick the best people for video work"""
        # Sort people by how good they are at video work
        people_with_scores = []
        for person in video_people:
            video_skill = getattr(person, 'video_skill_level', 0.7)
            overall_quality = getattr(person, 'how_good_they_are', 0.7)
            video_experience_years = getattr(person, 'video_experience_years', 1)

            # Calculate video score
            video_score = (
                video_skill * 0.4 +
                overall_quality * 0.3 +
                min(video_experience_years / 5, 1.0) * 0.3
            )

            people_with_scores.append((person, video_score))

        # Sort by score (best first)
        people_with_scores.sort(key=lambda x: x[1], reverse=True)

        # Pick the right number of people based on complexity
        if complexity == "complex":
            # Use multiple people for complex work
            num_people = min(3, len(people_with_scores))
        else:
            # Use one person for simple work
            num_people = 1

        return [person for person, score in people_with_scores[:num_people]]

    def _calculate_video_confidence(self, selected_people: List[Any], complexity: str) -> float:
        """Helper method to calculate how confident we are in our choice"""
        if not selected_people:
            return 0.0

        # Base confidence on people's video skills
        avg_video_skill = sum(getattr(person, 'video_skill_level', 0.7) for person in selected_people) / len(selected_people)

        # Adjust based on complexity
        if complexity == "complex" and len(selected_people) >= 2:
            # More confident with multiple people for complex work
            confidence = avg_video_skill + 0.1
        elif complexity == "simple":
            # Confident with good person for simple work
            confidence = avg_video_skill
        else:
            # Less confident if complex work but only one person
            confidence = avg_video_skill - 0.1

        return max(0.0, min(1.0, confidence))

    def get_video_stats(self) -> Dict[str, Any]:
        """Get both generic and video-specific stats"""
        # The base class provides generic stats automatically
        generic_stats = self.get_finding_stats()

        # I can add my own video-specific stats
        return {**generic_stats, **self.video_stats}


# ===== DEMONSTRATION =====

if __name__ == "__main__":
    print("🎬 Video Person Finder - Automatic Crystal Clear Naming Example")
    print("=" * 70)
    print()

    # Create a video person finder
    video_finder = VideoPersonFinder()

    print(f"✅ Created: {video_finder.name}")
    print(f"   ID: {video_finder.finder_id}")
    print()

    # Notice how ALL the method names are in everyday language automatically!
    print("🌟 Notice the everyday language method names (automatic from inheritance):")
    print(f"   • {video_finder.find_people_for_work.__name__}() - main method clients call")
    print(f"   • {video_finder.check_if_work_request_makes_sense.__name__}() - validation")
    print(f"   • {video_finder.get_people_who_might_be_available.__name__}() - people lookup")
    print(f"   • {video_finder.pick_the_right_people_for_domain.__name__}() - MY implementation")
    print(f"   • {video_finder.get_finding_stats.__name__}() - stats")
    print()

    # Create some mock people
    class MockPerson:
        def __init__(self, name, skills, video_skill=0.8, video_experience=True):
            self.name = name
            self.what_they_are_good_at = skills
            self.video_skill_level = video_skill
            self.video_experience = video_experience
            self.how_good_they_are = 0.85
            self.video_experience_years = 3

    available_people = [
        MockPerson("Sarah Video Expert", ["analyzing_videos", "object_detection"], 0.95, True),
        MockPerson("Mike AI Specialist", ["machine_learning", "data_analysis"], 0.7, False),
        MockPerson("Emma Computer Vision", ["computer_vision", "video_analysis"], 0.9, True),
    ]

    # Create some work to do
    video_work = {
        "work_id": "analyze_security_footage_001",
        "what_needs_doing": "Find suspicious people in security camera footage",
        "specific_requirements": {
            "video_format": "mp4",
            "what_to_look_for": ["suspicious_behavior", "unauthorized_access"],
            "how_accurate_it_needs_to_be": 0.95,
            "video_length_minutes": 45
        }
    }

    print("👥 Available people:")
    for person in available_people:
        print(f"   • {person.name}: {', '.join(person.what_they_are_good_at)} (video skill: {person.video_skill_level:.1%})")
    print()

    print("📋 Work to do:")
    print(f"   • {video_work['what_needs_doing']}")
    print(f"   • Looking for: {', '.join(video_work['specific_requirements']['what_to_look_for'])}")
    print(f"   • Accuracy needed: {video_work['specific_requirements']['how_accurate_it_needs_to_be']:.1%}")
    print()

    # Mock the people lookup to return our available people
    video_finder.get_people_who_might_be_available = lambda work: available_people

    # Use the video person finder - notice the everyday language method name!
    print("🔍 Finding people for video work...")
    result = video_finder.find_people_for_work(video_work)

    print("📊 Results:")
    print(f"   ✅ How we picked them: {result.how_we_picked_them}")
    print(f"   🎯 How confident we are: {result.how_confident_we_are:.1%}")
    print(f"   📝 Why we picked them: {result.why_we_picked_them}")
    if result.people_we_picked:
        print(f"   👤 People we picked: {[person.name for person in result.people_we_picked]}")
    print()

    # Show automatic stats tracking
    stats = video_finder.get_video_stats()
    print("📈 Automatic Stats (inherited from base class):")
    print(f"   • Work assignments made: {stats['work_assignments_made']}")
    print(f"   • Successful assignments: {stats['successful_assignments']}")
    print(f"   • Video work assigned: {stats['video_work_assigned']}")
    print(f"   • Complex video work: {stats['complex_video_work']}")
    print()

    print("🎉 SUCCESS!")
    print("=" * 70)
    print("✅ The VideoPersonFinder automatically inherited ALL the everyday language naming!")
    print("✅ I only had to implement ONE method: pick_the_right_people_for_domain()")
    print("✅ Everything else (validation, stats, method names) came automatically!")
    print("✅ This is how ALL use-case implementors should inherit from the base classes!")
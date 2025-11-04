"""
Video Person Finder - Finding People for Video Work
===================================================

Inherits from crystal clear PersonFinder base class.
Automatically gets everyday language naming - only implements domain-specific logic!
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'system-infrastructure'))

from crystal_clear_base_classes import PersonFinder, WhoWePickedAndWhy
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)


class VideoPersonFinder(PersonFinder):
    """
    Video person finder that automatically inherits crystal clear naming.

    Extends PersonFinder with video-specific strategies:
    - Prefers people with video experience
    - Considers video complexity and format
    - Optimizes for quality over speed

    Only implements pick_the_right_people_for_domain() - everything else is automatic!
    """

    def __init__(self):
        # The base class handles all the everyday language setup
        super().__init__("video_person_finder", "Video Person Finder")

        # Add video-specific stats
        self.video_stats = {
            "video_work_assigned": 0,
            "complex_video_work": 0,
            "simple_video_work": 0,
            "video_people_found": 0
        }

    def pick_the_right_people_for_domain(self, available_people: List[Any], work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """
        🎯 THE ONLY METHOD I NEED TO IMPLEMENT!

        Video-specific people picking strategy:
        1. Filter for video-experienced people
        2. Consider video complexity
        3. Match video work expertise
        4. Optimize for quality over speed
        """
        logger.info("Looking for people good at video work")

        # Get video-specific requirements
        work_requirements = work_to_do.get("specific_requirements", {})
        video_format = work_requirements.get("video_format", "mp4")
        what_to_look_for = work_requirements.get("what_to_look_for", [])
        how_accurate_needed = work_requirements.get("how_accurate_it_needs_to_be", 0.8)

        # Step 1: Filter for video-experienced people
        video_people = self._filter_video_people(available_people, what_to_look_for)
        if not video_people:
            return WhoWePickedAndWhy(
                people_we_picked=[],
                how_we_picked_them="video_experience_filter",
                how_confident_we_are=0.0,
                why_we_picked_them="No people found who are good at video work"
            )

        # Step 2: Consider video complexity
        complexity = self._figure_out_video_complexity(work_to_do)

        # Step 3: Select best people based on video expertise
        selected_people = self._pick_best_video_people(video_people, complexity, how_accurate_needed)

        # Update video-specific stats
        self.video_stats["video_work_assigned"] += 1
        self.video_stats["video_people_found"] += len(selected_people)
        if complexity == "complex":
            self.video_stats["complex_video_work"] += 1
        else:
            self.video_stats["simple_video_work"] += 1

        confidence = self._calculate_video_confidence(selected_people, complexity)

        return WhoWePickedAndWhy(
            people_we_picked=selected_people,
            how_we_picked_them="video_expertise_matching",
            how_confident_we_are=confidence,
            why_we_picked_them=f"Found {len(selected_people)} people good at video work (complexity: {complexity}, format: {video_format})"
        )

    def _filter_video_people(self, available_people: List[Any], what_to_look_for: List[str]) -> List[Any]:
        """Filter people with video annotation experience"""
        video_people = []

        for person in available_people:
            # Check if person has video annotation capabilities
            what_they_know = getattr(person, 'what_they_are_good_at', [])
            video_experience = getattr(person, 'video_experience', False)

            # Look for video-related skills
            video_skills = [
                "analyzing_videos", "video_annotation", "object_detection",
                "video_analysis", "computer_vision", "finding_objects_in_videos",
                "video_processing", "motion_detection"
            ]

            has_video_skills = any(skill in what_they_know for skill in video_skills)

            if has_video_skills or video_experience:
                # Further filter by specific annotation type if person has specialties
                person_specialties = getattr(person, 'video_specialties', [])
                if not person_specialties:
                    # If no specialties listed, assume they can do general video work
                    video_people.append(person)
                else:
                    # Check if their specialties match what we're looking for
                    if any(specialty in what_to_look_for for specialty in person_specialties):
                        video_people.append(person)
                    elif not what_to_look_for:  # If no specific requirements, include them
                        video_people.append(person)

        logger.info(f"Filtered to {len(video_people)} people with video experience from {len(available_people)} total")
        return video_people

    def _figure_out_video_complexity(self, work_to_do: Dict[str, Any]) -> str:
        """Figure out if video work is simple or complex"""
        work_requirements = work_to_do.get("specific_requirements", {})

        # Factors that increase complexity
        complexity_score = 0

        # More things to look for = more complex
        what_to_look_for = work_requirements.get("what_to_look_for", [])
        if len(what_to_look_for) > 3:
            complexity_score += 2
        elif len(what_to_look_for) > 1:
            complexity_score += 1

        # Higher accuracy needed = more complex
        accuracy_needed = work_requirements.get("how_accurate_it_needs_to_be", 0.8)
        if accuracy_needed > 0.95:
            complexity_score += 2
        elif accuracy_needed > 0.9:
            complexity_score += 1

        # Video length affects complexity
        video_length = work_requirements.get("video_length_minutes", 10)
        if video_length > 60:
            complexity_score += 2
        elif video_length > 30:
            complexity_score += 1

        # Resolution affects complexity
        resolution = work_requirements.get("resolution", "720p")
        if resolution in ["4k", "8k"]:
            complexity_score += 2
        elif resolution == "1080p":
            complexity_score += 1

        # Frame rate affects complexity
        frame_rate = work_requirements.get("frame_rate", 30)
        if frame_rate > 60:
            complexity_score += 1

        if complexity_score >= 5:
            return "very_complex"
        elif complexity_score >= 3:
            return "complex"
        elif complexity_score >= 1:
            return "medium"
        else:
            return "simple"

    def _pick_best_video_people(self, video_people: List[Any], complexity: str, accuracy_needed: float) -> List[Any]:
        """Pick the best people for video work based on their skills"""
        # Sort people by their video expertise scores
        people_with_scores = []

        for person in video_people:
            video_skill = getattr(person, 'video_skill_level', 0.7)
            overall_quality = getattr(person, 'how_good_they_are', 0.7)
            video_experience_years = getattr(person, 'video_experience_years', 1)
            video_projects_done = getattr(person, 'video_projects_completed', 10)

            # Calculate composite video score
            experience_score = min(video_experience_years / 5, 1.0)
            project_score = min(video_projects_done / 50, 1.0)

            video_score = (
                video_skill * 0.4 +           # Video skill level (most important)
                overall_quality * 0.3 +       # Overall work quality
                experience_score * 0.2 +      # Years of video experience
                project_score * 0.1           # Number of video projects
            )

            people_with_scores.append((person, video_score))

        # Sort by score (highest first)
        people_with_scores.sort(key=lambda x: x[1], reverse=True)

        # Select appropriate number based on complexity and accuracy requirements
        if complexity in ["very_complex", "complex"] or accuracy_needed > 0.95:
            # Use multiple people for complex/high-accuracy work
            num_people = min(3, len(people_with_scores))
        elif complexity == "medium" or accuracy_needed > 0.9:
            # Use 2 people for medium complexity
            num_people = min(2, len(people_with_scores))
        else:
            # Use 1 person for simple work
            num_people = 1

        selected = [person for person, score in people_with_scores[:num_people]]

        logger.info(f"Selected {len(selected)} people for {complexity} video work (accuracy needed: {accuracy_needed:.1%})")
        return selected

    def _calculate_video_confidence(self, selected_people: List[Any], complexity: str) -> float:
        """Calculate confidence in video work assignment"""
        if not selected_people:
            return 0.0

        # Base confidence on average video skill
        avg_video_skill = sum(getattr(person, 'video_skill_level', 0.7) for person in selected_people) / len(selected_people)
        avg_quality = sum(getattr(person, 'how_good_they_are', 0.7) for person in selected_people) / len(selected_people)

        # Combine video skill and general quality
        base_confidence = (avg_video_skill * 0.7 + avg_quality * 0.3)

        # Adjust for complexity and team size
        complexity_adjustments = {
            "simple": 0.1,
            "medium": 0.0,
            "complex": -0.05,
            "very_complex": -0.1
        }

        # Bonus for having multiple people on complex work
        team_bonus = 0.0
        if complexity in ["complex", "very_complex"] and len(selected_people) >= 2:
            team_bonus = 0.1
        elif complexity == "simple" and len(selected_people) == 1:
            team_bonus = 0.05

        confidence = base_confidence + complexity_adjustments.get(complexity, 0.0) + team_bonus
        return max(0.0, min(1.0, confidence))

    def get_video_stats(self) -> Dict[str, Any]:
        """Get both generic and video-specific statistics"""
        # The base class provides generic stats automatically
        generic_stats = self.get_finding_stats()

        # Add video-specific stats
        return {**generic_stats, **self.video_stats}


# For backward compatibility - redirect old imports
VideoRouter = VideoPersonFinder  # Old name → New name
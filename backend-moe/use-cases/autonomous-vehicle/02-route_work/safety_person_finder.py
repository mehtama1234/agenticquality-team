"""
Safety Person Finder - Finding Safety-Certified People for Critical Work
=======================================================================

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


class SafetyCriticalError(Exception):
    """Raised when safety requirements cannot be met"""
    pass


class SafetyPersonFinder(PersonFinder):
    """
    Safety-critical person finder that automatically inherits crystal clear naming.

    Extends PersonFinder with strict safety requirements:
    - ONLY uses safety-certified people
    - Requires redundancy for critical decisions
    - Validates safety compliance at every step
    - Fails fast if safety requirements can't be met

    Only implements pick_the_right_people_for_domain() - everything else is automatic!
    """

    def __init__(self):
        # The base class handles all the everyday language setup
        super().__init__("safety_person_finder", "Safety-Critical Person Finder")

        # Add safety-specific stats
        self.safety_stats = {
            "safety_critical_work_assigned": 0,
            "certification_failures": 0,
            "redundancy_applied": 0,
            "safety_violations": 0,
            "people_rejected_for_safety": 0
        }

    def check_if_work_request_makes_sense(self, work_to_do: Dict[str, Any]) -> bool:
        """Safety-critical work validation with strict requirements"""
        if not super().check_if_work_request_makes_sense(work_to_do):
            return False

        # Safety-critical validation - these fields are MANDATORY
        safety_requirements = [
            "safety_level",           # critical, high, medium
            "certification_required", # list of required certifications
            "redundancy_level",       # single, double, triple
            "failure_tolerance"       # how to handle failures
        ]

        work_reqs = work_to_do.get("specific_requirements", {})
        missing_requirements = [req for req in safety_requirements if req not in work_reqs]

        if missing_requirements:
            logger.error(f"Missing safety requirements: {missing_requirements}")
            return False

        # Validate safety level
        safety_level = work_reqs.get("safety_level")
        if safety_level not in ["critical", "high", "medium"]:
            logger.error(f"Invalid safety level: {safety_level}")
            return False

        return True

    def pick_the_right_people_for_domain(self, available_people: List[Any], work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """
        🎯 THE ONLY METHOD I NEED TO IMPLEMENT!

        Safety-critical people picking strategy:
        1. STRICT certification filtering - NO EXCEPTIONS
        2. Safety level assessment
        3. Redundancy requirements
        4. Fail-safe fallbacks
        """
        work_reqs = work_to_do.get("specific_requirements", {})
        safety_level = work_reqs.get("safety_level")
        required_certs = work_reqs.get("certification_required", [])
        redundancy_level = work_reqs.get("redundancy_level", "single")

        logger.info(f"Finding people for safety-critical work: level={safety_level}, certs={required_certs}, redundancy={redundancy_level}")

        # Step 1: STRICT certification filtering - NO EXCEPTIONS
        certified_people = self._filter_certified_people(available_people, required_certs, safety_level)
        if not certified_people:
            self.safety_stats["certification_failures"] += 1
            raise SafetyCriticalError(
                f"NO CERTIFIED PEOPLE AVAILABLE for safety level {safety_level} "
                f"with certifications {required_certs}. Cannot proceed with safety-critical work."
            )

        # Step 2: Apply redundancy requirements
        selected_people = self._apply_redundancy_requirements(certified_people, redundancy_level, safety_level)

        # Step 3: Final safety validation
        if not self._validate_safety_compliance(selected_people, work_to_do):
            self.safety_stats["safety_violations"] += 1
            raise SafetyCriticalError("Selected people do not meet safety compliance requirements")

        # Update safety stats
        self.safety_stats["safety_critical_work_assigned"] += 1
        if len(selected_people) > 1:
            self.safety_stats["redundancy_applied"] += 1

        confidence = self._calculate_safety_confidence(selected_people, safety_level)

        return WhoWePickedAndWhy(
            people_we_picked=selected_people,
            how_we_picked_them="safety_critical_certified_only",
            how_confident_we_are=confidence,
            why_we_picked_them=f"Selected {len(selected_people)} safety-certified people for {safety_level} work with {redundancy_level} redundancy"
        )

    def _filter_certified_people(self, available_people: List[Any], required_certs: List[str], safety_level: str) -> List[Any]:
        """Filter people with required safety certifications - STRICT"""
        certified_people = []
        rejected_count = 0

        for person in available_people:
            # Check safety certification status
            is_safety_certified = getattr(person, 'are_they_safety_certified', False)
            if not is_safety_certified:
                rejected_count += 1
                continue

            # Check specific certifications
            person_certs = getattr(person, 'what_certificates_they_have', [])
            has_required_certs = all(cert in person_certs for cert in required_certs)
            if not has_required_certs:
                rejected_count += 1
                continue

            # Check certification validity
            cert_valid = getattr(person, 'certification_valid', False)
            if not cert_valid:
                logger.warning(f"Person {getattr(person, 'their_name', 'Unknown')} has expired certifications")
                rejected_count += 1
                continue

            # Check safety level clearance
            person_safety_level = getattr(person, 'safety_clearance_level', 'medium')
            safety_hierarchy = {'critical': 3, 'high': 2, 'medium': 1}

            if safety_hierarchy.get(person_safety_level, 0) >= safety_hierarchy.get(safety_level, 0):
                certified_people.append(person)
            else:
                rejected_count += 1

        self.safety_stats["people_rejected_for_safety"] += rejected_count
        logger.info(f"Filtered to {len(certified_people)} certified people from {len(available_people)} total ({rejected_count} rejected for safety)")
        return certified_people

    def _apply_redundancy_requirements(self, certified_people: List[Any], redundancy_level: str, safety_level: str) -> List[Any]:
        """Apply redundancy requirements based on safety level"""
        redundancy_map = {
            "single": 1,
            "double": 2,
            "triple": 3
        }

        required_count = redundancy_map.get(redundancy_level, 1)

        # For critical safety level, always require at least double redundancy
        if safety_level == "critical" and required_count < 2:
            required_count = 2
            logger.info("Upgraded to double redundancy for critical safety level")

        if len(certified_people) < required_count:
            raise SafetyCriticalError(
                f"Insufficient certified people: need {required_count}, have {len(certified_people)}"
            )

        # Select top people based on safety rating
        scored_people = []
        for person in certified_people:
            safety_rating = getattr(person, 'safety_rating', 0.5)
            experience_years = getattr(person, 'safety_experience_years', 1)
            incident_count = getattr(person, 'safety_incidents', 0)
            overall_quality = getattr(person, 'how_good_they_are', 0.7)

            # Calculate safety score (higher is better)
            safety_score = (
                safety_rating * 0.4 +                              # Safety rating (most important)
                min(experience_years / 10, 1.0) * 0.3 +           # Safety experience
                max(0, 1.0 - incident_count * 0.1) * 0.2 +        # Incident history (fewer = better)
                overall_quality * 0.1                              # Overall work quality
            )

            scored_people.append((person, safety_score))

        # Sort by safety score (highest first)
        scored_people.sort(key=lambda x: x[1], reverse=True)

        # Select required number of people
        selected = [person for person, score in scored_people[:required_count]]

        logger.info(f"Selected {len(selected)} people for {redundancy_level} redundancy")
        return selected

    def _validate_safety_compliance(self, people: List[Any], work_to_do: Dict[str, Any]) -> bool:
        """Final safety compliance validation"""
        for person in people:
            # Check if person is currently in good standing
            good_standing = getattr(person, 'safety_good_standing', True)
            if not good_standing:
                logger.error(f"Person {getattr(person, 'their_name', 'Unknown')} not in safety good standing")
                return False

            # Check if person has any active safety restrictions
            restrictions = getattr(person, 'safety_restrictions', [])
            if restrictions:
                logger.error(f"Person {getattr(person, 'their_name', 'Unknown')} has active safety restrictions: {restrictions}")
                return False

            # Check recent safety performance
            recent_incidents = getattr(person, 'recent_safety_incidents', 0)
            if recent_incidents > 0:
                logger.warning(f"Person {getattr(person, 'their_name', 'Unknown')} has {recent_incidents} recent safety incidents")
                # For critical work, reject people with recent incidents
                work_reqs = work_to_do.get("specific_requirements", {})
                if work_reqs.get("safety_level") == "critical":
                    return False

        return True

    def _calculate_safety_confidence(self, people: List[Any], safety_level: str) -> float:
        """Calculate confidence based on safety factors"""
        if not people:
            return 0.0

        # Base confidence on average safety rating
        avg_safety_rating = sum(getattr(person, 'safety_rating', 0.5) for person in people) / len(people)

        # Bonus for redundancy
        redundancy_bonus = min(0.1 * (len(people) - 1), 0.2)

        # Adjustment based on safety level criticality
        safety_adjustments = {
            "critical": -0.1,  # More conservative for critical
            "high": 0.0,
            "medium": 0.1
        }

        # Bonus for high experience
        avg_experience = sum(getattr(person, 'safety_experience_years', 1) for person in people) / len(people)
        experience_bonus = min(avg_experience / 10, 0.1)

        confidence = (avg_safety_rating +
                     redundancy_bonus +
                     safety_adjustments.get(safety_level, 0.0) +
                     experience_bonus)

        return max(0.0, min(1.0, confidence))

    def get_safety_stats(self) -> Dict[str, Any]:
        """Get both generic and safety-specific statistics"""
        # The base class provides generic stats automatically
        generic_stats = self.get_finding_stats()

        # Add safety-specific stats
        return {**generic_stats, **self.safety_stats}


# For backward compatibility - redirect old imports
SafetyRouter = SafetyPersonFinder  # Old name → New name
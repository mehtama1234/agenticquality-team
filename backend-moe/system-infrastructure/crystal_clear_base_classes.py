"""
Crystal Clear Base Classes - Inheritance Pattern for Automatic Everyday Naming
=============================================================================

These base classes use the Template Method pattern to ensure that ALL
use-case implementations automatically get crystal clear everyday naming.

When you inherit from these classes, you ONLY need to implement the
domain-specific methods - all the everyday language naming is automatic!
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from enum import Enum
import logging

logger = logging.getLogger(__name__)

# ===== CRYSTAL CLEAR ENUMS =====

class HowGoodIsTheWork(Enum):
    """How good the work is"""
    AMAZING = "amazing"
    REALLY_GOOD = "really_good"
    GOOD_ENOUGH = "good_enough"
    NOT_SO_GOOD = "not_so_good"
    TERRIBLE = "terrible"

class HowUrgent(Enum):
    """How urgent the work is"""
    NOT_URGENT = "not_urgent"
    SOMEWHAT_URGENT = "somewhat_urgent"
    VERY_URGENT = "very_urgent"
    EMERGENCY = "emergency"

class WhatKindOfWork(Enum):
    """What type of work this is"""
    VIDEO_STUFF = "video_stuff"
    MEDICAL_STUFF = "medical_stuff"
    SAFETY_STUFF = "safety_stuff"
    TRADING_STUFF = "trading_stuff"
    LEGAL_STUFF = "legal_stuff"
    WRITING_STUFF = "writing_stuff"

# ===== CRYSTAL CLEAR DATA CLASSES =====

@dataclass
class WhoWePickedAndWhy:
    """Result of finding people for work"""
    people_we_picked: List[Any]
    how_we_picked_them: str
    how_confident_we_are: float
    why_we_picked_them: str

@dataclass
class OneThingWeChecked:
    """One thing we checked about the work"""
    what_we_checked: str
    how_good_it_was: float  # 0.0 to 1.0
    how_important_this_is: float  # relative importance
    details: str
    did_it_pass: bool

@dataclass
class WhatWeFoundOut:
    """Everything we found out about how good the work is"""
    overall_score: float  # 0.0 to 1.0
    how_good_overall: HowGoodIsTheWork
    individual_things_we_checked: List[OneThingWeChecked]
    is_work_good_enough: bool
    what_we_think: str
    how_to_make_it_better: List[str]

# ===== CRYSTAL CLEAR BASE CLASSES =====

class PersonFinder(ABC):
    """
    Base class for finding people to do work.

    USE-CASE IMPLEMENTORS: Just inherit from this class and implement
    pick_the_right_people_for_domain() - all the everyday language naming
    is automatic!

    Template Method Pattern:
    1. check_if_work_request_makes_sense() - generic validation
    2. get_people_who_might_be_available() - generic people lookup
    3. pick_the_right_people_for_domain() - YOUR DOMAIN-SPECIFIC LOGIC HERE
    4. All the everyday language wrapper methods are provided for you!
    """

    def __init__(self, finder_id: str, name: str):
        self.finder_id = finder_id
        self.name = name
        self.finding_stats = {
            "work_assignments_made": 0,
            "successful_assignments": 0,
            "failed_assignments": 0,
            "avg_finding_time_ms": 0.0
        }

    def find_people_for_work(self, work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """
        MAIN PUBLIC METHOD - This is what clients call.

        Use-case implementors don't need to override this!
        It uses the Template Method pattern to call your domain-specific logic.
        """
        logger.info(f"Finding people for work {work_to_do.get('work_id', 'unknown')} using {self.name}")

        # Step 1: Generic validation
        if not self.check_if_work_request_makes_sense(work_to_do):
            raise ValueError(f"This work request doesn't make sense: {work_to_do}")

        # Step 2: Generic people lookup
        people_who_might_help = self.get_people_who_might_be_available(work_to_do)
        if not people_who_might_help:
            raise RuntimeError("No people available to do this work")

        # Step 3: YOUR DOMAIN-SPECIFIC LOGIC (the only method you need to implement!)
        result = self.pick_the_right_people_for_domain(people_who_might_help, work_to_do)

        # Step 4: Automatic stats tracking
        self.finding_stats["work_assignments_made"] += 1
        if result.people_we_picked:
            self.finding_stats["successful_assignments"] += 1
        else:
            self.finding_stats["failed_assignments"] += 1

        logger.info(f"Picked {len(result.people_we_picked)} people: {result.why_we_picked_them}")
        return result

    def check_if_work_request_makes_sense(self, work_to_do: Dict[str, Any]) -> bool:
        """
        Generic validation - override only if you need domain-specific validation.
        Most use-case implementors won't need to override this.
        """
        must_have_fields = ["work_id", "what_needs_doing", "specific_requirements"]
        return all(field in work_to_do for field in must_have_fields)

    def get_people_who_might_be_available(self, work_to_do: Dict[str, Any]) -> List[Any]:
        """
        Generic people lookup - override only if you need special lookup logic.
        Most use-case implementors won't need to override this.
        """
        # This would connect to agents marketplace
        logger.info("Looking up who might be available to help")
        return []  # TODO: Connect to actual list of people

    @abstractmethod
    def pick_the_right_people_for_domain(self, available_people: List[Any], work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """
        🎯 THE ONLY METHOD YOU NEED TO IMPLEMENT!

        This is where you put your domain-specific logic for picking people.
        Everything else (everyday language naming, stats, validation) is automatic!

        Args:
            available_people: People who might be available to help
            work_to_do: Work that needs to be done

        Returns:
            WhoWePickedAndWhy with selected people and reasoning

        Example for VideoPersonFinder:
            ```python
            def pick_the_right_people_for_domain(self, available_people, work_to_do):
                # Your video-specific logic here
                video_experts = [p for p in available_people if p.good_at_video]
                best_person = max(video_experts, key=lambda p: p.video_rating)
                return WhoWePickedAndWhy(
                    people_we_picked=[best_person],
                    how_we_picked_them="video_expertise_matching",
                    how_confident_we_are=0.9,
                    why_we_picked_them=f"Picked {best_person.name} - best video expert"
                )
            ```
        """
        pass

    def get_finding_stats(self) -> Dict[str, Any]:
        """Get people finding performance statistics - automatic for all subclasses"""
        return self.finding_stats.copy()


class WorkQualityChecker(ABC):
    """
    Base class for checking how good work is.

    USE-CASE IMPLEMENTORS: Just inherit from this class and implement
    check_how_good_domain_work_is() - all the everyday language naming
    is automatic!

    Template Method Pattern:
    1. check_if_inputs_make_sense() - generic validation
    2. check_basic_things_about_work() - generic quality checks
    3. check_how_good_domain_work_is() - YOUR DOMAIN-SPECIFIC LOGIC HERE
    4. All the everyday language wrapper methods are provided for you!
    """

    def __init__(self, checker_id: str, name: str, minimum_score_to_pass: float = 0.7):
        self.checker_id = checker_id
        self.name = name
        self.minimum_score_to_pass = minimum_score_to_pass
        self.checking_stats = {
            "how_many_times_we_checked_work": 0,
            "how_many_times_work_was_good_enough": 0,
            "how_many_times_work_was_not_good_enough": 0,
            "average_work_quality": 0.0
        }

    def check_how_good_work_is(self, work_result: Dict[str, Any], what_client_wants: Dict[str, Any]) -> WhatWeFoundOut:
        """
        MAIN PUBLIC METHOD - This is what clients call.

        Use-case implementors don't need to override this!
        It uses the Template Method pattern to call your domain-specific logic.
        """
        logger.info(f"Checking how good work is with {self.name}")

        # Step 1: Generic validation
        if not self.check_if_inputs_make_sense(work_result, what_client_wants):
            return self._create_bad_result("Inputs don't make sense for checking work quality")

        # Step 2: Generic basic checks
        basic_things_we_checked = self.check_basic_things_about_work(work_result)

        # Step 3: YOUR DOMAIN-SPECIFIC LOGIC (the only method you need to implement!)
        domain_things_we_checked = self.check_how_good_domain_work_is(work_result, what_client_wants)

        # Step 4: Automatic result calculation
        everything_we_checked = basic_things_we_checked + domain_things_we_checked
        overall_score = self.calculate_overall_score(everything_we_checked)
        how_good_overall = self.figure_out_how_good_work_is(overall_score)
        work_is_good_enough = overall_score >= self.minimum_score_to_pass

        # Step 5: Automatic feedback generation
        what_we_think = self.tell_client_what_we_think(everything_we_checked, overall_score, work_is_good_enough)
        how_to_make_better = self.suggest_how_to_make_work_better(everything_we_checked, how_good_overall)

        # Step 6: Automatic stats tracking
        self.checking_stats["how_many_times_we_checked_work"] += 1
        if work_is_good_enough:
            self.checking_stats["how_many_times_work_was_good_enough"] += 1
        else:
            self.checking_stats["how_many_times_work_was_not_good_enough"] += 1

        # Update running average
        current_avg = self.checking_stats["average_work_quality"]
        count = self.checking_stats["how_many_times_we_checked_work"]
        self.checking_stats["average_work_quality"] = (current_avg * (count - 1) + overall_score) / count

        result = WhatWeFoundOut(
            overall_score=overall_score,
            how_good_overall=how_good_overall,
            individual_things_we_checked=everything_we_checked,
            is_work_good_enough=work_is_good_enough,
            what_we_think=what_we_think,
            how_to_make_it_better=how_to_make_better
        )

        logger.info(f"Work quality check complete: {overall_score:.2f} ({'GOOD ENOUGH' if work_is_good_enough else 'NOT GOOD ENOUGH'})")
        return result

    def check_if_inputs_make_sense(self, work_result: Dict[str, Any], what_client_wants: Dict[str, Any]) -> bool:
        """
        Generic validation - override only if you need domain-specific validation.
        Most use-case implementors won't need to override this.
        """
        if not work_result:
            logger.error("No work result to check")
            return False

        if not what_client_wants:
            logger.error("Don't know what client wants")
            return False

        required_fields = ["result_id", "content", "metadata"]
        return all(field in work_result for field in required_fields)

    def check_basic_things_about_work(self, work_result: Dict[str, Any]) -> List[OneThingWeChecked]:
        """
        Generic basic checks - override only if you need different basic checks.
        Most use-case implementors won't need to override this.
        """
        things_we_checked = []

        # Check if everything is complete
        completeness_score = self._check_if_work_is_complete(work_result)
        things_we_checked.append(OneThingWeChecked(
            what_we_checked="completeness",
            how_good_it_was=completeness_score,
            how_important_this_is=0.3,
            details=f"Work completeness: {completeness_score:.1%}",
            did_it_pass=completeness_score >= 0.8
        ))

        # Check if format is valid
        format_score = self._check_if_format_is_valid(work_result)
        things_we_checked.append(OneThingWeChecked(
            what_we_checked="format_validity",
            how_good_it_was=format_score,
            how_important_this_is=0.2,
            details=f"Format validation: {format_score:.1%}",
            did_it_pass=format_score >= 0.9
        ))

        return things_we_checked

    @abstractmethod
    def check_how_good_domain_work_is(self, work_result: Dict[str, Any], what_client_wants: Dict[str, Any]) -> List[OneThingWeChecked]:
        """
        🎯 THE ONLY METHOD YOU NEED TO IMPLEMENT!

        This is where you put your domain-specific quality checking logic.
        Everything else (everyday language naming, stats, basic checks) is automatic!

        Args:
            work_result: The work result to check
            what_client_wants: Domain-specific things the client wants

        Returns:
            List of domain-specific OneThingWeChecked objects

        Example for MedicalWorkQualityChecker:
            ```python
            def check_how_good_domain_work_is(self, work_result, what_client_wants):
                checks = []

                # Check medical accuracy
                accuracy = self._check_medical_accuracy(work_result)
                checks.append(OneThingWeChecked(
                    what_we_checked="medical_accuracy",
                    how_good_it_was=accuracy,
                    how_important_this_is=0.5,
                    details=f"Medical accuracy: {accuracy:.1%}",
                    did_it_pass=accuracy >= 0.99
                ))

                return checks
            ```
        """
        pass

    # All the helper methods below are automatic - use-case implementors don't need to worry about these!

    def calculate_overall_score(self, things_we_checked: List[OneThingWeChecked]) -> float:
        """Automatic - calculates weighted overall score"""
        if not things_we_checked:
            return 0.0
        total_weighted_score = sum(thing.how_good_it_was * thing.how_important_this_is for thing in things_we_checked)
        total_weight = sum(thing.how_important_this_is for thing in things_we_checked)
        return total_weighted_score / total_weight if total_weight > 0 else 0.0

    def figure_out_how_good_work_is(self, score: float) -> HowGoodIsTheWork:
        """Automatic - converts score to everyday language quality level"""
        if score >= 0.9:
            return HowGoodIsTheWork.AMAZING
        elif score >= 0.8:
            return HowGoodIsTheWork.REALLY_GOOD
        elif score >= 0.7:
            return HowGoodIsTheWork.GOOD_ENOUGH
        elif score >= 0.5:
            return HowGoodIsTheWork.NOT_SO_GOOD
        else:
            return HowGoodIsTheWork.TERRIBLE

    def tell_client_what_we_think(self, things_we_checked: List[OneThingWeChecked], overall_score: float, work_is_good_enough: bool) -> str:
        """Automatic - generates feedback in everyday language"""
        status = "GOOD ENOUGH" if work_is_good_enough else "NOT GOOD ENOUGH"
        things_that_failed = [thing for thing in things_we_checked if not thing.did_it_pass]
        what_we_think = f"Work quality check {status} with overall score {overall_score:.1%}. "
        if things_that_failed:
            what_we_think += f"Things that need work: {', '.join(thing.what_we_checked for thing in things_that_failed)}. "
        return what_we_think

    def suggest_how_to_make_work_better(self, things_we_checked: List[OneThingWeChecked], how_good_overall: HowGoodIsTheWork) -> List[str]:
        """Automatic - generates improvement suggestions in everyday language"""
        suggestions = []
        things_that_failed = [thing for thing in things_we_checked if not thing.did_it_pass]
        for thing in things_that_failed:
            if thing.what_we_checked == "completeness":
                suggestions.append("Make sure all required parts are finished")
            elif thing.what_we_checked == "format_validity":
                suggestions.append("Fix formatting problems")
        if how_good_overall in [HowGoodIsTheWork.NOT_SO_GOOD, HowGoodIsTheWork.TERRIBLE]:
            suggestions.append("Consider having someone else do this work")
        return suggestions

    def _check_if_work_is_complete(self, work_result: Dict[str, Any]) -> float:
        """Helper method - automatic"""
        required_fields = ["result_id", "content", "metadata", "timestamp"]
        present_fields = sum(1 for field in required_fields if work_result.get(field))
        return present_fields / len(required_fields)

    def _check_if_format_is_valid(self, work_result: Dict[str, Any]) -> float:
        """Helper method - automatic"""
        content = work_result.get("content")
        if not content:
            return 0.0
        if isinstance(content, str) and len(content.strip()) > 0:
            return 1.0
        elif isinstance(content, (dict, list)) and content:
            return 1.0
        else:
            return 0.0

    def _create_bad_result(self, reason: str) -> WhatWeFoundOut:
        """Helper method - automatic"""
        return WhatWeFoundOut(
            overall_score=0.0,
            how_good_overall=HowGoodIsTheWork.TERRIBLE,
            individual_things_we_checked=[],
            is_work_good_enough=False,
            what_we_think=f"Work quality check failed: {reason}",
            how_to_make_it_better=["Fix input problems and try again"]
        )

    def get_our_checking_stats(self) -> Dict[str, Any]:
        """Get checking statistics - automatic for all subclasses"""
        return self.checking_stats.copy()


# ===== EXAMPLES FOR USE-CASE IMPLEMENTORS =====

class SimplePersonFinder(PersonFinder):
    """
    Example implementation showing how easy it is to inherit from PersonFinder.
    Use-case implementors only need to implement one method!
    """

    def __init__(self):
        super().__init__("simple_person_finder", "Simple Person Finder")

    def pick_the_right_people_for_domain(self, available_people: List[Any], work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """The ONLY method you need to implement - everything else is automatic!"""
        skills_needed = work_to_do.get("specific_requirements", {}).get("skills_needed", [])

        # Simple skill matching logic
        people_who_can_help = []
        for person in available_people:
            what_they_know = getattr(person, 'what_they_are_good_at', [])
            if any(skill in what_they_know for skill in skills_needed):
                people_who_can_help.append(person)

        if people_who_can_help:
            picked = [people_who_can_help[0]]  # Pick first person who can help
            return WhoWePickedAndWhy(
                people_we_picked=picked,
                how_we_picked_them="simple_skill_match",
                how_confident_we_are=0.7,
                why_we_picked_them=f"Found person with skills we need: {skills_needed}"
            )
        else:
            return WhoWePickedAndWhy(
                people_we_picked=[],
                how_we_picked_them="simple_skill_match",
                how_confident_we_are=0.0,
                why_we_picked_them="Nobody available has the skills we need"
            )


class SimpleWorkQualityChecker(WorkQualityChecker):
    """
    Example implementation showing how easy it is to inherit from WorkQualityChecker.
    Use-case implementors only need to implement one method!
    """

    def __init__(self):
        super().__init__("simple_work_quality_checker", "Simple Work Quality Checker")

    def check_how_good_domain_work_is(self, work_result: Dict[str, Any], what_client_wants: Dict[str, Any]) -> List[OneThingWeChecked]:
        """The ONLY method you need to implement - everything else is automatic!"""
        things_we_checked = []

        # Simple accuracy check if we know what result should be
        if "what_result_should_be" in what_client_wants:
            actual = work_result.get("content")
            expected = what_client_wants["what_result_should_be"]
            accuracy = 1.0 if actual == expected else 0.5

            things_we_checked.append(OneThingWeChecked(
                what_we_checked="accuracy",
                how_good_it_was=accuracy,
                how_important_this_is=0.4,
                details=f"Result accuracy: {accuracy:.1%}",
                did_it_pass=accuracy >= 0.8
            ))

        return things_we_checked
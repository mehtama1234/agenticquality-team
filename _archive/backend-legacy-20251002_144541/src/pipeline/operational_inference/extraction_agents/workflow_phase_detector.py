#!/usr/bin/env python3
"""
Workflow Phase Detection Agent
=============================
Detects explicit and implicit workflow phases in guideline documents.
Finds patterns like pilot → benchmark → production even when not explicitly stated.
"""

import re
from dataclasses import dataclass
from typing import List, Dict, Any, Optional, Tuple
from enum import Enum

class PhaseType(Enum):
    PILOT = "pilot"
    BENCHMARK = "benchmark"
    VALIDATION = "validation"
    TESTING = "testing"
    PRODUCTION = "production"
    QUALITY_ASSURANCE = "quality_assurance"
    TRAINING = "training"
    SCALING = "scaling"

@dataclass
class DetectedPhase:
    """A detected workflow phase with context"""
    phase_type: PhaseType
    explicit_mention: bool  # True if explicitly named in text
    confidence: float
    context_text: str
    indicators: List[str]
    volume_hints: List[str]
    duration_hints: List[str]
    team_size_hints: List[str]

@dataclass
class PhaseTransition:
    """Detected transition between phases"""
    from_phase: PhaseType
    to_phase: PhaseType
    transition_criteria: List[str]
    quality_gates: List[str]
    confidence: float

class WorkflowPhaseDetector:
    """Detects workflow phases from guideline text"""

    def __init__(self):
        self.phase_patterns = self._initialize_phase_patterns()
        self.transition_patterns = self._initialize_transition_patterns()
        self.volume_patterns = self._initialize_volume_patterns()

    def _initialize_phase_patterns(self) -> Dict[PhaseType, Dict[str, List[str]]]:
        """Initialize patterns for detecting different phases"""

        return {
            PhaseType.PILOT: {
                "explicit": ["pilot", "pilot phase", "pilot study", "pilot test"],
                "implicit": [
                    "initial test", "small scale", "proof of concept", "feasibility",
                    "validation run", "trial run", "prototype", "sample test",
                    "first batch", "limited scope", "test phase"
                ],
                "volume_indicators": ["100", "small", "limited", "few", "initial"],
                "purpose_indicators": ["validate", "test", "verify", "confirm"]
            },

            PhaseType.BENCHMARK: {
                "explicit": ["benchmark", "benchmarking", "baseline", "benchmark phase"],
                "implicit": [
                    "establish baseline", "quality baseline", "performance baseline",
                    "standard setting", "reference point", "comparison study",
                    "calibration", "measurement phase"
                ],
                "volume_indicators": ["1000", "moderate", "representative", "sample"],
                "purpose_indicators": ["establish", "measure", "calibrate", "compare"]
            },

            PhaseType.PRODUCTION: {
                "explicit": ["production", "production phase", "full production", "production annotation"],
                "implicit": [
                    "full scale", "full volume", "main annotation", "bulk processing",
                    "large scale", "complete dataset", "final annotation",
                    "delivery phase", "execution phase"
                ],
                "volume_indicators": ["10000", "full", "complete", "all", "entire"],
                "purpose_indicators": ["deliver", "complete", "execute", "process"]
            },

            PhaseType.QUALITY_ASSURANCE: {
                "explicit": ["qa", "quality assurance", "quality review", "qa phase"],
                "implicit": [
                    "quality check", "review phase", "validation", "verification",
                    "quality control", "accuracy check", "final review"
                ],
                "volume_indicators": ["sample", "percentage", "random"],
                "purpose_indicators": ["review", "check", "validate", "verify"]
            },

            PhaseType.TRAINING: {
                "explicit": ["training", "training phase", "onboarding", "education"],
                "implicit": [
                    "learning", "preparation", "guideline review", "skill development",
                    "orientation", "familiarization", "practice"
                ],
                "volume_indicators": ["examples", "samples", "practice"],
                "purpose_indicators": ["learn", "practice", "prepare", "train"]
            }
        }

    def _initialize_transition_patterns(self) -> List[Dict[str, Any]]:
        """Initialize patterns for detecting phase transitions"""

        return [
            {
                "pattern": r"(?:after|following|once).*(?:pilot|initial).*(?:move to|proceed to|begin|start)",
                "from_phase": PhaseType.PILOT,
                "to_phase": PhaseType.BENCHMARK,
                "indicators": ["pilot completion", "initial validation"]
            },
            {
                "pattern": r"(?:after|following|once).*(?:benchmark|baseline).*(?:move to|proceed to|begin|start)",
                "from_phase": PhaseType.BENCHMARK,
                "to_phase": PhaseType.PRODUCTION,
                "indicators": ["benchmark completion", "baseline established"]
            },
            {
                "pattern": r"(?:before|prior to).*(?:production|full scale)",
                "from_phase": PhaseType.PILOT,
                "to_phase": PhaseType.PRODUCTION,
                "indicators": ["pre-production requirements"]
            }
        ]

    def _initialize_volume_patterns(self) -> Dict[str, Tuple[int, int]]:
        """Map volume words to approximate ranges"""

        return {
            "few": (10, 100),
            "small": (50, 200),
            "limited": (100, 500),
            "moderate": (500, 2000),
            "significant": (1000, 5000),
            "large": (5000, 20000),
            "extensive": (10000, 50000),
            "complete": (10000, 100000)
        }

    def detect_phases(self, text: str) -> List[DetectedPhase]:
        """
        Detect workflow phases in guideline text

        Args:
            text: Full guideline text content

        Returns:
            List of detected phases with confidence scores
        """

        text_lower = text.lower()
        detected_phases = []

        print(f"🔍 DETECTING WORKFLOW PHASES")
        print("=" * 40)

        for phase_type, patterns in self.phase_patterns.items():
            phase_detection = self._detect_single_phase(text_lower, phase_type, patterns)
            if phase_detection:
                detected_phases.append(phase_detection)
                print(f"  ✅ Found {phase_type.value}: {phase_detection.confidence:.2f} confidence")

        # If no explicit phases found, infer from common patterns
        if not detected_phases:
            detected_phases = self._infer_implicit_phases(text_lower)

        return sorted(detected_phases, key=lambda x: x.confidence, reverse=True)

    def _detect_single_phase(self, text: str, phase_type: PhaseType, patterns: Dict[str, List[str]]) -> Optional[DetectedPhase]:
        """Detect a single phase type in the text"""

        confidence = 0.0
        indicators_found = []
        context_snippets = []
        volume_hints = []
        duration_hints = []
        explicit = False

        # Check for explicit mentions
        for pattern in patterns["explicit"]:
            if pattern in text:
                confidence += 0.4
                indicators_found.append(f"explicit: {pattern}")
                explicit = True
                context_snippets.append(self._extract_context(text, pattern))

        # Check for implicit indicators
        for pattern in patterns["implicit"]:
            if pattern in text:
                confidence += 0.2
                indicators_found.append(f"implicit: {pattern}")
                context_snippets.append(self._extract_context(text, pattern))

        # Check for volume indicators
        for volume_indicator in patterns.get("volume_indicators", []):
            if volume_indicator in text:
                confidence += 0.1
                volume_hints.append(volume_indicator)

        # Check for purpose indicators
        for purpose_indicator in patterns.get("purpose_indicators", []):
            if purpose_indicator in text:
                confidence += 0.1

        # Extract duration hints
        duration_hints = self._extract_duration_hints(text)

        if confidence > 0.2:  # Minimum threshold for detection
            return DetectedPhase(
                phase_type=phase_type,
                explicit_mention=explicit,
                confidence=min(confidence, 1.0),
                context_text=" | ".join(context_snippets[:3]),
                indicators=indicators_found,
                volume_hints=volume_hints,
                duration_hints=duration_hints,
                team_size_hints=self._extract_team_size_hints(text)
            )

        return None

    def _extract_context(self, text: str, pattern: str, context_chars: int = 100) -> str:
        """Extract context around a found pattern"""

        index = text.find(pattern)
        if index == -1:
            return ""

        start = max(0, index - context_chars // 2)
        end = min(len(text), index + len(pattern) + context_chars // 2)

        return text[start:end].strip()

    def _extract_duration_hints(self, text: str) -> List[str]:
        """Extract duration hints like 'weeks', 'days', time periods"""

        duration_patterns = [
            r'(\d+)\s*(?:weeks?|wks?)',
            r'(\d+)\s*(?:days?)',
            r'(\d+)\s*(?:months?)',
            r'(\d+)-(\d+)\s*(?:weeks?|days?|months?)'
        ]

        hints = []
        for pattern in duration_patterns:
            matches = re.findall(pattern, text)
            hints.extend([str(match) for match in matches])

        return hints

    def _extract_team_size_hints(self, text: str) -> List[str]:
        """Extract team size hints"""

        team_patterns = [
            r'(\d+)\s*(?:annotators?|reviewers?|people|persons?)',
            r'team\s*of\s*(\d+)',
            r'(\d+)\s*(?:person|people)\s*team'
        ]

        hints = []
        for pattern in team_patterns:
            matches = re.findall(pattern, text)
            hints.extend(matches)

        return hints

    def _infer_implicit_phases(self, text: str) -> List[DetectedPhase]:
        """Infer phases when none are explicitly mentioned"""

        inferred_phases = []

        # Look for quality requirements → implies QA phase
        if any(word in text for word in ["accuracy", "quality", "threshold", "review"]):
            inferred_phases.append(DetectedPhase(
                phase_type=PhaseType.QUALITY_ASSURANCE,
                explicit_mention=False,
                confidence=0.6,
                context_text="Quality requirements detected",
                indicators=["quality_requirements_present"],
                volume_hints=[],
                duration_hints=[],
                team_size_hints=[]
            ))

        # Look for annotation task → implies production phase
        if any(word in text for word in ["annotate", "annotation", "label", "tag"]):
            inferred_phases.append(DetectedPhase(
                phase_type=PhaseType.PRODUCTION,
                explicit_mention=False,
                confidence=0.7,
                context_text="Annotation task detected",
                indicators=["annotation_task_present"],
                volume_hints=[],
                duration_hints=[],
                team_size_hints=[]
            ))

        return inferred_phases

    def detect_phase_transitions(self, text: str, detected_phases: List[DetectedPhase]) -> List[PhaseTransition]:
        """Detect transitions between phases"""

        transitions = []
        text_lower = text.lower()

        for transition_pattern in self.transition_patterns:
            if re.search(transition_pattern["pattern"], text_lower):
                transitions.append(PhaseTransition(
                    from_phase=transition_pattern["from_phase"],
                    to_phase=transition_pattern["to_phase"],
                    transition_criteria=transition_pattern["indicators"],
                    quality_gates=[],
                    confidence=0.8
                ))

        # Infer logical transitions from detected phases
        phase_types = [p.phase_type for p in detected_phases]

        if PhaseType.PILOT in phase_types and PhaseType.PRODUCTION in phase_types:
            transitions.append(PhaseTransition(
                from_phase=PhaseType.PILOT,
                to_phase=PhaseType.PRODUCTION,
                transition_criteria=["logical_sequence"],
                quality_gates=["pilot_validation"],
                confidence=0.6
            ))

        return transitions

    def estimate_phase_volumes(self, detected_phases: List[DetectedPhase], total_volume: int) -> Dict[PhaseType, int]:
        """Estimate volume allocation across phases"""

        volume_allocation = {}

        # Default allocations if no specific hints
        default_allocations = {
            PhaseType.PILOT: 0.05,      # 5%
            PhaseType.BENCHMARK: 0.15,  # 15%
            PhaseType.PRODUCTION: 0.80  # 80%
        }

        for phase in detected_phases:
            if phase.volume_hints:
                # Try to extract specific numbers
                numbers = re.findall(r'\d+', " ".join(phase.volume_hints))
                if numbers:
                    volume_allocation[phase.phase_type] = int(numbers[0])
                else:
                    # Use default allocation
                    volume_allocation[phase.phase_type] = int(
                        total_volume * default_allocations.get(phase.phase_type, 0.1)
                    )
            else:
                volume_allocation[phase.phase_type] = int(
                    total_volume * default_allocations.get(phase.phase_type, 0.1)
                )

        return volume_allocation

    def generate_phase_summary(self, detected_phases: List[DetectedPhase], transitions: List[PhaseTransition]) -> Dict[str, Any]:
        """Generate a comprehensive phase analysis summary"""

        return {
            "phases_detected": len(detected_phases),
            "explicit_phases": len([p for p in detected_phases if p.explicit_mention]),
            "implicit_phases": len([p for p in detected_phases if not p.explicit_mention]),
            "phase_types": [p.phase_type.value for p in detected_phases],
            "transitions_detected": len(transitions),
            "workflow_complexity": self._assess_workflow_complexity(detected_phases, transitions),
            "recommended_approach": self._recommend_workflow_approach(detected_phases)
        }

    def _assess_workflow_complexity(self, phases: List[DetectedPhase], transitions: List[PhaseTransition]) -> str:
        """Assess overall workflow complexity"""

        if len(phases) >= 3 and len(transitions) >= 2:
            return "Complex multi-phase workflow"
        elif len(phases) == 2:
            return "Standard two-phase workflow"
        elif len(phases) == 1:
            return "Simple single-phase workflow"
        else:
            return "Workflow structure unclear"

    def _recommend_workflow_approach(self, phases: List[DetectedPhase]) -> str:
        """Recommend workflow approach based on detected phases"""

        phase_types = [p.phase_type for p in phases]

        if PhaseType.PILOT in phase_types and PhaseType.PRODUCTION in phase_types:
            return "Implement pilot validation before full production"
        elif PhaseType.QUALITY_ASSURANCE in phase_types:
            return "Focus on quality assurance processes"
        elif len(phases) == 0:
            return "Design explicit workflow phases for better project management"
        else:
            return "Develop phase transition criteria and quality gates"


# Test function
def test_workflow_phase_detector():
    """Test the workflow phase detector with Amazon PII-like content"""

    # Sample text similar to Amazon PII guideline
    sample_text = """
    2. Prompt and completion annotation phase

    2.1 PRODUCTION ANNOTATION
    Prompts and completions should be annotated based on the main task guidelines.
    Each row of data should receive 3 independent annotation passes, or 2 passes in cases where no adjudication is needed.
    Annotators should not confer with each other during the task.

    The vendor is encouraged to send annotation questions to AWS for clarification.
    AWS will provide the model-generated completions to be annotated before the beginning of the annotation phase of the project.

    Quality requirements:
    - Naturalness: 70% threshold
    - Clarity: 95% threshold
    - Grammar: 70% threshold

    Statistical sampling will be used for quality assurance.
    Initial validation should confirm process effectiveness before full scale annotation.
    """

    detector = WorkflowPhaseDetector()

    print("🔍 TESTING WORKFLOW PHASE DETECTOR")
    print("=" * 50)

    # Detect phases
    detected_phases = detector.detect_phases(sample_text)

    print(f"\n📋 DETECTED PHASES:")
    for phase in detected_phases:
        print(f"  • {phase.phase_type.value.upper()}")
        print(f"    Explicit: {phase.explicit_mention}")
        print(f"    Confidence: {phase.confidence:.2f}")
        print(f"    Indicators: {', '.join(phase.indicators[:3])}")
        if phase.context_text:
            print(f"    Context: {phase.context_text[:100]}...")
        print()

    # Detect transitions
    transitions = detector.detect_phase_transitions(sample_text, detected_phases)

    print(f"🔄 DETECTED TRANSITIONS:")
    for transition in transitions:
        print(f"  • {transition.from_phase.value} → {transition.to_phase.value}")
        print(f"    Criteria: {', '.join(transition.transition_criteria)}")
        print(f"    Confidence: {transition.confidence:.2f}")
        print()

    # Generate summary
    summary = detector.generate_phase_summary(detected_phases, transitions)

    print(f"📊 WORKFLOW ANALYSIS SUMMARY:")
    for key, value in summary.items():
        print(f"  • {key}: {value}")

    return detected_phases, transitions, summary

if __name__ == "__main__":
    test_workflow_phase_detector()
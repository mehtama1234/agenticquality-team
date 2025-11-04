"""
Emergency Services (911/999) Voice Annotation System
====================================================

Complete implementation of multi-layered annotation system for emergency calls.
Includes threat assessment, acoustic scene analysis, medical triage,
multi-party tracking, and dispatcher decision support.
"""

import json
import wave
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass, field
from enum import Enum
import re
from collections import defaultdict, Counter
import logging

from config import (
    EmergencyType, PriorityLevel, get_domain_config,
    ACOUSTIC_SCENE_CONFIG, MEDICAL_TRIAGE_CONFIG,
    MULTI_PARTY_CONFIG, DISPATCHER_SUPPORT_CONFIG
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ===================== DATA MODELS =====================

@dataclass
class CallMetadata:
    """Metadata for emergency call"""
    call_id: str
    timestamp: datetime
    phone_number: str
    location_data: Optional[Dict] = None
    call_duration_seconds: float = 0.0
    recording_quality_db: float = 0.0

@dataclass
class ThreatAssessment:
    """Layer 1: Immediate threat assessment"""
    immediate_danger: bool
    threat_type: Optional[str]
    weapons_mentioned: List[str]
    violence_occurring: str  # none, past, threatened, active
    medical_emergency: Optional[str]
    confidence: float
    time_to_assessment_seconds: float

@dataclass
class AcousticScene:
    """Layer 2: Acoustic scene analysis"""
    background_sounds: List[Dict[str, Any]]
    voice_stress_level: float  # 0-10 scale
    caller_emotional_state: str
    environment_type: str
    number_of_speakers: int
    audio_quality_score: float

@dataclass
class InformationExtraction:
    """Layer 3: Critical information extraction"""
    location: Dict[str, Any]
    victim_count: Optional[int]
    suspect_description: Optional[Dict]
    vehicle_description: Optional[Dict]
    medical_symptoms: List[str]
    caller_name: Optional[str]
    callback_number: Optional[str]

@dataclass
class SpeakerAnalysis:
    """Layer 4: Multi-party speaker analysis"""
    speakers: List[Dict[str, Any]]
    primary_caller: Dict
    interaction_dynamics: str
    potential_perpetrator_present: bool
    child_present: bool
    elderly_present: bool

@dataclass
class MedicalTriage:
    """Medical triage assessment"""
    triage_category: str  # immediate, delayed, minor, deceased
    breathing_status: str
    consciousness_level: str  # AVPU scale
    bleeding_severity: str
    chief_complaint: str
    medications_mentioned: List[str]
    allergies_mentioned: List[str]

@dataclass
class DispatchRecommendation:
    """Layer 5: Dispatcher decision support"""
    priority_level: PriorityLevel
    recommended_units: List[str]
    special_equipment: List[str]
    pre_arrival_instructions: List[str]
    safety_warnings: List[str]
    estimated_response_time: Optional[int]
    hospital_recommendation: Optional[str]

@dataclass
class QualityMetrics:
    """Quality assessment of annotation"""
    annotation_completeness: float
    confidence_score: float
    inter_annotator_agreement: Optional[float]
    requires_expert_review: bool
    quality_issues: List[str]
    training_value: str  # high, medium, low

# ===================== CORE ANNOTATION SYSTEM =====================

class EmergencyCallAnnotationSystem:
    """
    Main system for annotating emergency calls with multiple layers of analysis
    """

    def __init__(self):
        self.config = get_domain_config()
        self.threat_detector = ThreatDetector()
        self.acoustic_analyzer = AcousticSceneAnalyzer()
        self.info_extractor = InformationExtractor()
        self.speaker_tracker = MultiPartySpeakerTracker()
        self.medical_triager = MedicalTriageAnalyzer()
        self.dispatch_supporter = DispatcherDecisionSupport()
        self.quality_validator = QualityValidator()

    def annotate_emergency_call(
        self,
        audio_file_path: str,
        transcript: str,
        metadata: CallMetadata,
        annotator_id: str
    ) -> Dict[str, Any]:
        """
        Complete multi-layered annotation of emergency call

        Args:
            audio_file_path: Path to audio recording
            transcript: Text transcript of call
            metadata: Call metadata
            annotator_id: ID of human annotator

        Returns:
            Complete annotation with all layers
        """
        logger.info(f"Starting annotation for call {metadata.call_id}")

        annotation_start = datetime.now()

        # Layer 1: Threat Assessment (PRIORITY - must be done first)
        threat_assessment = self.threat_detector.assess_threat(
            transcript, audio_file_path, metadata
        )

        # Layer 2: Acoustic Scene Analysis
        acoustic_scene = self.acoustic_analyzer.analyze_scene(
            audio_file_path, transcript
        )

        # Layer 3: Information Extraction
        extracted_info = self.info_extractor.extract_information(
            transcript, acoustic_scene
        )

        # Layer 4: Multi-Party Speaker Analysis
        speaker_analysis = self.speaker_tracker.analyze_speakers(
            audio_file_path, transcript, acoustic_scene
        )

        # Layer 5: Medical Triage (if applicable)
        medical_triage = None
        if self._is_medical_call(threat_assessment, transcript):
            medical_triage = self.medical_triager.perform_triage(
                transcript, extracted_info, threat_assessment
            )

        # Layer 6: Dispatcher Decision Support
        dispatch_recommendation = self.dispatch_supporter.generate_recommendation(
            threat_assessment,
            acoustic_scene,
            extracted_info,
            speaker_analysis,
            medical_triage
        )

        # Quality Validation
        quality_metrics = self.quality_validator.validate_annotation(
            threat_assessment,
            acoustic_scene,
            extracted_info,
            dispatch_recommendation
        )

        annotation_time = (datetime.now() - annotation_start).total_seconds()

        # Compile complete annotation
        complete_annotation = {
            "call_metadata": {
                "call_id": metadata.call_id,
                "timestamp": metadata.timestamp.isoformat(),
                "duration_seconds": metadata.call_duration_seconds,
                "recording_quality_db": metadata.recording_quality_db
            },
            "threat_assessment": self._serialize_dataclass(threat_assessment),
            "acoustic_scene": self._serialize_dataclass(acoustic_scene),
            "extracted_information": self._serialize_dataclass(extracted_info),
            "speaker_analysis": self._serialize_dataclass(speaker_analysis),
            "medical_triage": self._serialize_dataclass(medical_triage) if medical_triage else None,
            "dispatch_recommendation": self._serialize_dataclass(dispatch_recommendation),
            "quality_metrics": self._serialize_dataclass(quality_metrics),
            "annotation_metadata": {
                "annotator_id": annotator_id,
                "annotation_time_seconds": annotation_time,
                "annotation_timestamp": datetime.now().isoformat(),
                "system_version": "1.0.0"
            }
        }

        logger.info(f"Completed annotation for call {metadata.call_id} in {annotation_time:.2f} seconds")

        return complete_annotation

    def _is_medical_call(self, threat: ThreatAssessment, transcript: str) -> bool:
        """Determine if call involves medical emergency"""
        medical_keywords = [
            "breathing", "chest pain", "bleeding", "unconscious",
            "heart", "stroke", "seizure", "diabetic", "overdose",
            "pregnant", "baby", "injury", "ambulance"
        ]

        if threat.medical_emergency:
            return True

        transcript_lower = transcript.lower()
        return any(keyword in transcript_lower for keyword in medical_keywords)

    def _serialize_dataclass(self, obj: Any) -> Dict:
        """Convert dataclass to dictionary"""
        if obj is None:
            return None

        from dataclasses import asdict
        return asdict(obj)

# ===================== LAYER 1: THREAT ASSESSMENT =====================

class ThreatDetector:
    """
    Analyzes immediate threats and danger levels
    """

    def __init__(self):
        self.weapon_keywords = [
            "gun", "knife", "weapon", "bomb", "explosive",
            "shoot", "stab", "kill", "armed"
        ]

        self.violence_keywords = [
            "hitting", "beating", "attacking", "fighting",
            "assault", "abuse", "hurt", "punch", "kick"
        ]

        self.medical_keywords = [
            "not breathing", "unconscious", "heart attack",
            "stroke", "bleeding", "overdose", "seizure"
        ]

    def assess_threat(
        self,
        transcript: str,
        audio_path: str,
        metadata: CallMetadata
    ) -> ThreatAssessment:
        """
        Perform immediate threat assessment
        """
        assessment_start = datetime.now()

        # Analyze transcript for threats
        transcript_lower = transcript.lower()

        # Check for weapons
        weapons_mentioned = []
        for weapon in self.weapon_keywords:
            if weapon in transcript_lower:
                weapons_mentioned.append(weapon)

        # Assess violence status
        violence_occurring = self._assess_violence_status(transcript_lower)

        # Check for medical emergency
        medical_emergency = self._assess_medical_emergency(transcript_lower)

        # Determine immediate danger
        immediate_danger = (
            len(weapons_mentioned) > 0 or
            violence_occurring == "active" or
            medical_emergency in ["not_breathing", "unconscious", "severe_bleeding"]
        )

        # Calculate confidence based on clarity and keyword matches
        confidence = self._calculate_threat_confidence(
            transcript, weapons_mentioned, violence_occurring, medical_emergency
        )

        time_to_assessment = (datetime.now() - assessment_start).total_seconds()

        # Determine threat type
        threat_type = self._determine_threat_type(
            weapons_mentioned, violence_occurring, medical_emergency
        )

        return ThreatAssessment(
            immediate_danger=immediate_danger,
            threat_type=threat_type,
            weapons_mentioned=weapons_mentioned,
            violence_occurring=violence_occurring,
            medical_emergency=medical_emergency,
            confidence=confidence,
            time_to_assessment_seconds=time_to_assessment
        )

    def _assess_violence_status(self, transcript: str) -> str:
        """Determine if violence is none, past, threatened, or active"""
        active_indicators = ["right now", "happening now", "he's hitting", "she's attacking"]
        threat_indicators = ["going to", "will", "threatened to", "said he would"]
        past_indicators = ["hit me", "attacked me", "was beaten", "got hurt"]

        for indicator in active_indicators:
            if indicator in transcript:
                return "active"

        for indicator in threat_indicators:
            if indicator in transcript:
                return "threatened"

        for indicator in past_indicators:
            if indicator in transcript:
                return "past"

        return "none"

    def _assess_medical_emergency(self, transcript: str) -> Optional[str]:
        """Identify type of medical emergency if present"""
        critical_medical = {
            "not breathing": ["not breathing", "can't breathe", "stopped breathing"],
            "unconscious": ["unconscious", "won't wake up", "passed out", "unresponsive"],
            "severe_bleeding": ["bleeding badly", "lot of blood", "bleeding out"],
            "chest_pain": ["chest pain", "heart attack", "chest hurts"],
            "stroke": ["stroke", "can't speak", "face drooping", "can't move arm"]
        }

        for condition, keywords in critical_medical.items():
            for keyword in keywords:
                if keyword in transcript:
                    return condition

        return None

    def _calculate_threat_confidence(
        self,
        transcript: str,
        weapons: List[str],
        violence: str,
        medical: Optional[str]
    ) -> float:
        """Calculate confidence in threat assessment"""
        confidence = 0.5  # Base confidence

        # Increase confidence for clear indicators
        if weapons:
            confidence += 0.2
        if violence in ["active", "threatened"]:
            confidence += 0.15
        if medical:
            confidence += 0.15

        # Decrease confidence for unclear audio
        if "[unintelligible]" in transcript or "[inaudible]" in transcript:
            confidence -= 0.1

        # Cap confidence between 0 and 1
        return min(max(confidence, 0.0), 1.0)

    def _determine_threat_type(
        self,
        weapons: List[str],
        violence: str,
        medical: Optional[str]
    ) -> Optional[str]:
        """Determine primary threat type"""
        if "gun" in weapons or "shoot" in weapons:
            return "active_shooter" if violence == "active" else "armed_threat"
        elif weapons:
            return "armed_threat"
        elif violence == "active":
            return "active_violence"
        elif medical:
            return "medical_emergency"
        elif violence == "threatened":
            return "threatened_violence"
        else:
            return None

# ===================== LAYER 2: ACOUSTIC SCENE ANALYSIS =====================

class AcousticSceneAnalyzer:
    """
    Analyzes audio environment and caller stress
    """

    def __init__(self):
        self.critical_sounds = ACOUSTIC_SCENE_CONFIG["critical_sounds"]
        self.stress_indicators = ACOUSTIC_SCENE_CONFIG["stress_indicators"]
        self.environment_types = ACOUSTIC_SCENE_CONFIG["environment_types"]

    def analyze_scene(self, audio_path: str, transcript: str) -> AcousticScene:
        """
        Analyze acoustic properties of the call
        """
        # Load audio data
        audio_features = self._extract_audio_features(audio_path)

        # Detect background sounds
        background_sounds = self._detect_background_sounds(audio_features)

        # Analyze voice stress
        voice_stress = self._analyze_voice_stress(audio_features)

        # Determine emotional state
        emotional_state = self._determine_emotional_state(
            voice_stress, audio_features, transcript
        )

        # Classify environment
        environment = self._classify_environment(background_sounds, audio_features)

        # Count speakers
        num_speakers = self._count_speakers(audio_features)

        # Calculate audio quality
        audio_quality = self._calculate_audio_quality(audio_features)

        return AcousticScene(
            background_sounds=background_sounds,
            voice_stress_level=voice_stress,
            caller_emotional_state=emotional_state,
            environment_type=environment,
            number_of_speakers=num_speakers,
            audio_quality_score=audio_quality
        )

    def _extract_audio_features(self, audio_path: str) -> Dict:
        """Extract audio features for analysis"""
        # In production, this would use actual audio processing libraries
        # For demo, returning mock features
        features = {
            "sample_rate": 16000,
            "duration_seconds": 180,
            "avg_amplitude": 0.3,
            "peak_amplitude": 0.8,
            "snr_db": 45,
            "pitch_mean": 200,
            "pitch_std": 50,
            "energy": 0.6,
            "spectral_centroid": 1500
        }
        return features

    def _detect_background_sounds(self, features: Dict) -> List[Dict]:
        """Detect critical background sounds"""
        detected_sounds = []

        # Simulated sound detection
        # In production, use audio classification model
        example_sounds = [
            {"sound": "screaming", "timestamp": 12.5, "confidence": 0.85, "distance": "near"},
            {"sound": "dog_barking", "timestamp": 45.2, "confidence": 0.72, "distance": "far"},
            {"sound": "traffic", "timestamp": 0, "confidence": 0.90, "distance": "background"}
        ]

        for sound in example_sounds:
            if sound["sound"] in self.critical_sounds:
                sound["critical"] = True
            detected_sounds.append(sound)

        return detected_sounds

    def _analyze_voice_stress(self, features: Dict) -> float:
        """Analyze voice stress level (0-10 scale)"""
        stress_level = 5.0  # Baseline

        # Pitch elevation indicates stress
        if features["pitch_mean"] > 250:
            stress_level += 2.0

        # High pitch variation indicates panic
        if features["pitch_std"] > 75:
            stress_level += 1.5

        # High energy can indicate shouting/panic
        if features["energy"] > 0.7:
            stress_level += 1.0

        return min(stress_level, 10.0)

    def _determine_emotional_state(
        self,
        stress_level: float,
        features: Dict,
        transcript: str
    ) -> str:
        """Determine caller's emotional state"""
        if stress_level >= 8:
            return "panicked"
        elif stress_level >= 6:
            return "highly_distressed"
        elif stress_level >= 4:
            return "anxious"
        elif "crying" in transcript.lower() or "sobbing" in transcript.lower():
            return "crying"
        else:
            return "calm"

    def _classify_environment(
        self,
        sounds: List[Dict],
        features: Dict
    ) -> str:
        """Classify the environment type"""
        # Check for traffic sounds
        if any(s["sound"] == "traffic" for s in sounds):
            return "outdoor_street"

        # Check for indoor indicators
        if features["snr_db"] > 50:  # Quiet environment
            return "indoor_residential"

        # Default to unknown
        return "unknown"

    def _count_speakers(self, features: Dict) -> int:
        """Estimate number of distinct speakers"""
        # In production, use speaker diarization
        # For demo, return estimate
        return 2

    def _calculate_audio_quality(self, features: Dict) -> float:
        """Calculate audio quality score (0-1)"""
        quality = 0.5

        # Good SNR improves quality
        if features["snr_db"] > 40:
            quality += 0.3
        elif features["snr_db"] > 30:
            quality += 0.2

        # Check for clipping
        if features["peak_amplitude"] < 0.95:
            quality += 0.2

        return min(quality, 1.0)

# ===================== LAYER 3: INFORMATION EXTRACTION =====================

class InformationExtractor:
    """
    Extracts critical information from call
    """

    def extract_information(
        self,
        transcript: str,
        acoustic_scene: AcousticScene
    ) -> InformationExtraction:
        """
        Extract all critical information from call
        """
        # Extract location
        location = self._extract_location(transcript)

        # Extract victim count
        victim_count = self._extract_victim_count(transcript)

        # Extract descriptions
        suspect_desc = self._extract_suspect_description(transcript)
        vehicle_desc = self._extract_vehicle_description(transcript)

        # Extract medical symptoms
        medical_symptoms = self._extract_medical_symptoms(transcript)

        # Extract caller information
        caller_name = self._extract_caller_name(transcript)
        callback_number = self._extract_phone_number(transcript)

        return InformationExtraction(
            location=location,
            victim_count=victim_count,
            suspect_description=suspect_desc,
            vehicle_description=vehicle_desc,
            medical_symptoms=medical_symptoms,
            caller_name=caller_name,
            callback_number=callback_number
        )

    def _extract_location(self, transcript: str) -> Dict[str, Any]:
        """Extract location information"""
        location = {
            "address": None,
            "landmarks": [],
            "city": None,
            "confidence": 0.0
        }

        # Look for address patterns
        address_pattern = r'\d+\s+[A-Za-z\s]+(Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln)'
        address_match = re.search(address_pattern, transcript, re.IGNORECASE)

        if address_match:
            location["address"] = address_match.group()
            location["confidence"] = 0.9

        # Look for landmarks
        landmark_keywords = ["near", "by", "at the", "next to", "across from"]
        for keyword in landmark_keywords:
            if keyword in transcript.lower():
                # Extract the landmark mention
                idx = transcript.lower().index(keyword)
                landmark_text = transcript[idx:idx+50].split('.')[0]
                location["landmarks"].append(landmark_text)

        return location

    def _extract_victim_count(self, transcript: str) -> Optional[int]:
        """Extract number of victims"""
        number_words = {
            "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
            "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
            "multiple": -1, "several": -1, "many": -1
        }

        transcript_lower = transcript.lower()

        # Look for explicit numbers
        for word, count in number_words.items():
            if word in transcript_lower:
                if "people" in transcript_lower or "person" in transcript_lower:
                    return count if count > 0 else None

        # Look for digit patterns
        pattern = r'(\d+)\s*(people|persons?|victims?|injured|hurt)'
        match = re.search(pattern, transcript_lower)
        if match:
            return int(match.group(1))

        return None

    def _extract_suspect_description(self, transcript: str) -> Optional[Dict]:
        """Extract suspect description"""
        description = {}

        # Physical descriptors
        height_pattern = r"(tall|short|medium height|\d+'\d+\"?|\d+ feet)"
        weight_pattern = r"(thin|heavy|skinny|large|pounds|lbs)"
        clothing_pattern = r"(wearing|dressed in|has on)\s+([^.]+)"

        if re.search(height_pattern, transcript, re.IGNORECASE):
            description["height"] = re.search(height_pattern, transcript, re.IGNORECASE).group()

        if re.search(clothing_pattern, transcript, re.IGNORECASE):
            description["clothing"] = re.search(clothing_pattern, transcript, re.IGNORECASE).group(2)

        return description if description else None

    def _extract_vehicle_description(self, transcript: str) -> Optional[Dict]:
        """Extract vehicle description"""
        vehicle = {}

        # Vehicle patterns
        color_pattern = r"(red|blue|white|black|silver|gray|green|yellow)\s+(car|truck|van|suv)"
        make_pattern = r"(Toyota|Ford|Chevy|Chevrolet|Honda|Nissan|BMW|Mercedes)"
        license_pattern = r"(license|plate).{0,20}([A-Z0-9]{3,8})"

        color_match = re.search(color_pattern, transcript, re.IGNORECASE)
        if color_match:
            vehicle["color"] = color_match.group(1)
            vehicle["type"] = color_match.group(2)

        make_match = re.search(make_pattern, transcript, re.IGNORECASE)
        if make_match:
            vehicle["make"] = make_match.group()

        return vehicle if vehicle else None

    def _extract_medical_symptoms(self, transcript: str) -> List[str]:
        """Extract medical symptoms mentioned"""
        symptoms = []

        medical_terms = [
            "chest pain", "difficulty breathing", "unconscious",
            "bleeding", "seizure", "diabetic", "allergic reaction",
            "broken", "burn", "overdose", "pregnant", "labor"
        ]

        transcript_lower = transcript.lower()
        for term in medical_terms:
            if term in transcript_lower:
                symptoms.append(term)

        return symptoms

    def _extract_caller_name(self, transcript: str) -> Optional[str]:
        """Extract caller's name if provided"""
        # Look for "my name is" pattern
        name_pattern = r"(my name is|I'm|I am)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)"
        match = re.search(name_pattern, transcript)

        if match:
            return match.group(2)

        return None

    def _extract_phone_number(self, transcript: str) -> Optional[str]:
        """Extract phone number if provided"""
        # US phone number pattern
        phone_pattern = r"(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})"
        match = re.search(phone_pattern, transcript)

        if match:
            return match.group()

        return None

# ===================== LAYER 4: MULTI-PARTY SPEAKER TRACKING =====================

class MultiPartySpeakerTracker:
    """
    Tracks and analyzes multiple speakers in call
    """

    def __init__(self):
        self.speaker_roles = MULTI_PARTY_CONFIG["speaker_roles"]
        self.interaction_patterns = MULTI_PARTY_CONFIG["interaction_patterns"]

    def analyze_speakers(
        self,
        audio_path: str,
        transcript: str,
        acoustic_scene: AcousticScene
    ) -> SpeakerAnalysis:
        """
        Analyze all speakers in the call
        """
        # Identify individual speakers
        speakers = self._identify_speakers(audio_path, transcript)

        # Identify primary caller
        primary_caller = self._identify_primary_caller(speakers, transcript)

        # Analyze interaction dynamics
        dynamics = self._analyze_interaction_dynamics(speakers, transcript)

        # Check for specific speaker types
        perpetrator_present = self._detect_perpetrator(speakers, transcript)
        child_present = self._detect_child_speaker(speakers)
        elderly_present = self._detect_elderly_speaker(speakers)

        return SpeakerAnalysis(
            speakers=speakers,
            primary_caller=primary_caller,
            interaction_dynamics=dynamics,
            potential_perpetrator_present=perpetrator_present,
            child_present=child_present,
            elderly_present=elderly_present
        )

    def _identify_speakers(self, audio_path: str, transcript: str) -> List[Dict]:
        """Identify individual speakers"""
        # In production, use speaker diarization
        # For demo, create mock speaker data
        speakers = [
            {
                "speaker_id": "SPEAKER_1",
                "role": "caller",
                "gender": "female",
                "age_estimate": "adult",
                "speaking_time_percent": 0.6,
                "stress_level": "high"
            },
            {
                "speaker_id": "SPEAKER_2",
                "role": "unknown",
                "gender": "male",
                "age_estimate": "adult",
                "speaking_time_percent": 0.2,
                "stress_level": "moderate"
            }
        ]

        # Add dispatcher
        speakers.append({
            "speaker_id": "DISPATCHER",
            "role": "dispatcher",
            "speaking_time_percent": 0.2,
            "stress_level": "calm"
        })

        return speakers

    def _identify_primary_caller(
        self,
        speakers: List[Dict],
        transcript: str
    ) -> Dict:
        """Identify the primary caller"""
        # Usually the non-dispatcher with most speaking time
        non_dispatcher = [s for s in speakers if s.get("role") != "dispatcher"]

        if non_dispatcher:
            primary = max(non_dispatcher, key=lambda x: x["speaking_time_percent"])
            return primary

        return speakers[0] if speakers else {}

    def _analyze_interaction_dynamics(
        self,
        speakers: List[Dict],
        transcript: str
    ) -> str:
        """Analyze how speakers interact"""
        # Check for conflict indicators
        conflict_words = ["stop", "no", "don't", "help", "please", "leave"]
        conflict_count = sum(1 for word in conflict_words if word in transcript.lower())

        if conflict_count > 3:
            return "hostile"
        elif any(s["stress_level"] == "high" for s in speakers):
            return "panicked"
        else:
            return "cooperative"

    def _detect_perpetrator(
        self,
        speakers: List[Dict],
        transcript: str
    ) -> bool:
        """Detect if perpetrator may be present"""
        threat_indicators = [
            "he's here", "she's here", "they're here",
            "don't call", "hang up", "shut up"
        ]

        transcript_lower = transcript.lower()
        return any(indicator in transcript_lower for indicator in threat_indicators)

    def _detect_child_speaker(self, speakers: List[Dict]) -> bool:
        """Detect if a child is speaking"""
        return any(s.get("age_estimate") == "child" for s in speakers)

    def _detect_elderly_speaker(self, speakers: List[Dict]) -> bool:
        """Detect if elderly person is speaking"""
        return any(s.get("age_estimate") == "elderly" for s in speakers)

# ===================== LAYER 5: MEDICAL TRIAGE =====================

class MedicalTriageAnalyzer:
    """
    Performs medical triage assessment
    """

    def __init__(self):
        self.triage_config = MEDICAL_TRIAGE_CONFIG

    def perform_triage(
        self,
        transcript: str,
        extracted_info: InformationExtraction,
        threat: ThreatAssessment
    ) -> MedicalTriage:
        """
        Perform medical triage assessment
        """
        # Assess breathing
        breathing = self._assess_breathing(transcript)

        # Assess consciousness (AVPU scale)
        consciousness = self._assess_consciousness(transcript)

        # Assess bleeding
        bleeding = self._assess_bleeding(transcript)

        # Determine triage category
        category = self._determine_triage_category(
            breathing, consciousness, bleeding, extracted_info.medical_symptoms
        )

        # Extract chief complaint
        chief_complaint = self._extract_chief_complaint(
            transcript, extracted_info.medical_symptoms
        )

        # Extract medications
        medications = self._extract_medications(transcript)

        # Extract allergies
        allergies = self._extract_allergies(transcript)

        return MedicalTriage(
            triage_category=category,
            breathing_status=breathing,
            consciousness_level=consciousness,
            bleeding_severity=bleeding,
            chief_complaint=chief_complaint,
            medications_mentioned=medications,
            allergies_mentioned=allergies
        )

    def _assess_breathing(self, transcript: str) -> str:
        """Assess breathing status"""
        transcript_lower = transcript.lower()

        if "not breathing" in transcript_lower or "stopped breathing" in transcript_lower:
            return "not_breathing"
        elif "difficulty breathing" in transcript_lower or "hard to breathe" in transcript_lower:
            return "labored"
        elif "breathing fast" in transcript_lower or "hyperventilating" in transcript_lower:
            return "rapid"
        else:
            return "normal"

    def _assess_consciousness(self, transcript: str) -> str:
        """Assess consciousness level (AVPU scale)"""
        transcript_lower = transcript.lower()

        if "unconscious" in transcript_lower or "won't wake up" in transcript_lower:
            return "unresponsive"
        elif "confused" in transcript_lower or "doesn't make sense" in transcript_lower:
            return "verbal"
        elif "responds to pain" in transcript_lower:
            return "pain"
        else:
            return "alert"

    def _assess_bleeding(self, transcript: str) -> str:
        """Assess bleeding severity"""
        transcript_lower = transcript.lower()

        if "bleeding badly" in transcript_lower or "lot of blood" in transcript_lower:
            return "severe"
        elif "bleeding" in transcript_lower:
            return "moderate"
        else:
            return "none"

    def _determine_triage_category(
        self,
        breathing: str,
        consciousness: str,
        bleeding: str,
        symptoms: List[str]
    ) -> str:
        """Determine triage category (START triage)"""
        # Immediate (Red)
        if (breathing == "not_breathing" or
            consciousness == "unresponsive" or
            bleeding == "severe"):
            return "immediate"

        # Delayed (Yellow)
        elif (breathing == "labored" or
              consciousness in ["verbal", "pain"] or
              bleeding == "moderate"):
            return "delayed"

        # Minor (Green)
        else:
            return "minor"

    def _extract_chief_complaint(
        self,
        transcript: str,
        symptoms: List[str]
    ) -> str:
        """Extract the main medical complaint"""
        if symptoms:
            return symptoms[0]  # Primary symptom

        # Look for complaint patterns
        complaint_pattern = r"(?:complaining of|having|experiencing)\s+([^.]+)"
        match = re.search(complaint_pattern, transcript, re.IGNORECASE)

        if match:
            return match.group(1).strip()

        return "unspecified medical emergency"

    def _extract_medications(self, transcript: str) -> List[str]:
        """Extract mentioned medications"""
        medications = []

        # Common medications
        med_list = [
            "aspirin", "insulin", "nitroglycerin", "epinephrine",
            "inhaler", "medication", "pills", "prescription"
        ]

        transcript_lower = transcript.lower()
        for med in med_list:
            if med in transcript_lower:
                medications.append(med)

        return medications

    def _extract_allergies(self, transcript: str) -> List[str]:
        """Extract mentioned allergies"""
        allergies = []

        allergy_pattern = r"allergic to\s+([^.,]+)"
        matches = re.findall(allergy_pattern, transcript, re.IGNORECASE)

        for match in matches:
            allergies.append(match.strip())

        return allergies

# ===================== DISPATCHER DECISION SUPPORT =====================

class DispatcherDecisionSupport:
    """
    Generates dispatch recommendations based on all analysis layers
    """

    def __init__(self):
        self.dispatch_config = DISPATCHER_SUPPORT_CONFIG

    def generate_recommendation(
        self,
        threat: ThreatAssessment,
        acoustic: AcousticScene,
        info: InformationExtraction,
        speakers: SpeakerAnalysis,
        medical: Optional[MedicalTriage]
    ) -> DispatchRecommendation:
        """
        Generate comprehensive dispatch recommendation
        """
        # Determine priority level
        priority = self._determine_priority(threat, medical)

        # Determine required units
        units = self._determine_units(threat, medical, speakers)

        # Determine special equipment
        equipment = self._determine_special_equipment(threat, info, acoustic)

        # Generate pre-arrival instructions
        pre_arrival = self._generate_pre_arrival_instructions(
            threat, medical, info
        )

        # Generate safety warnings
        safety_warnings = self._generate_safety_warnings(
            threat, speakers, acoustic
        )

        # Estimate response time
        response_time = self._estimate_response_time(priority, info.location)

        # Recommend hospital if medical
        hospital = self._recommend_hospital(medical, info.location) if medical else None

        return DispatchRecommendation(
            priority_level=priority,
            recommended_units=units,
            special_equipment=equipment,
            pre_arrival_instructions=pre_arrival,
            safety_warnings=safety_warnings,
            estimated_response_time=response_time,
            hospital_recommendation=hospital
        )

    def _determine_priority(
        self,
        threat: ThreatAssessment,
        medical: Optional[MedicalTriage]
    ) -> PriorityLevel:
        """Determine dispatch priority"""
        # Priority 1 - Immediate life threat
        if (threat.immediate_danger or
            (medical and medical.triage_category == "immediate") or
            threat.threat_type == "active_shooter"):
            return PriorityLevel.PRIORITY_1_IMMEDIATE

        # Priority 2 - Urgent
        elif (threat.violence_occurring == "threatened" or
              (medical and medical.triage_category == "delayed")):
            return PriorityLevel.PRIORITY_2_URGENT

        # Priority 3 - Delayed
        elif threat.threat_type or (medical and medical.triage_category == "minor"):
            return PriorityLevel.PRIORITY_3_DELAYED

        # Priority 4 - Non-emergency
        else:
            return PriorityLevel.PRIORITY_4_NON_EMERGENCY

    def _determine_units(
        self,
        threat: ThreatAssessment,
        medical: Optional[MedicalTriage],
        speakers: SpeakerAnalysis
    ) -> List[str]:
        """Determine which units to dispatch"""
        units = []

        # Medical units
        if medical or threat.medical_emergency:
            units.append("ambulance")
            if medical and medical.triage_category == "immediate":
                units.append("paramedic_supervisor")

        # Police units
        if threat.weapons_mentioned or threat.violence_occurring != "none":
            units.append("police")
            if threat.threat_type == "active_shooter":
                units.append("SWAT")

        # Specialized units
        if speakers.child_present and threat.immediate_danger:
            units.append("child_services")

        if speakers.potential_perpetrator_present:
            units.append("additional_police")

        return units

    def _determine_special_equipment(
        self,
        threat: ThreatAssessment,
        info: InformationExtraction,
        acoustic: AcousticScene
    ) -> List[str]:
        """Determine special equipment needed"""
        equipment = []

        if "fire" in str(threat.threat_type):
            equipment.append("fire_suppression")

        if threat.medical_emergency == "severe_bleeding":
            equipment.append("trauma_kit")

        if acoustic.environment_type == "wilderness":
            equipment.append("search_and_rescue")

        return equipment

    def _generate_pre_arrival_instructions(
        self,
        threat: ThreatAssessment,
        medical: Optional[MedicalTriage],
        info: InformationExtraction
    ) -> List[str]:
        """Generate pre-arrival instructions for caller"""
        instructions = []

        if medical:
            if medical.breathing_status == "not_breathing":
                instructions.append("Begin CPR if trained")
            if medical.bleeding_severity == "severe":
                instructions.append("Apply direct pressure to wound")

        if threat.threat_type == "active_shooter":
            instructions.append("Run, Hide, Fight protocol")
            instructions.append("Silence phones")

        if threat.violence_occurring == "active":
            instructions.append("Get to a safe location if possible")
            instructions.append("Lock doors")

        return instructions

    def _generate_safety_warnings(
        self,
        threat: ThreatAssessment,
        speakers: SpeakerAnalysis,
        acoustic: AcousticScene
    ) -> List[str]:
        """Generate safety warnings for responders"""
        warnings = []

        if threat.weapons_mentioned:
            warnings.append(f"Weapons reported: {', '.join(threat.weapons_mentioned)}")

        if speakers.potential_perpetrator_present:
            warnings.append("Perpetrator may still be on scene")

        if acoustic.environment_type == "unknown":
            warnings.append("Scene conditions unknown - approach with caution")

        return warnings

    def _estimate_response_time(
        self,
        priority: PriorityLevel,
        location: Dict
    ) -> Optional[int]:
        """Estimate response time in minutes"""
        if not location or not location.get("address"):
            return None

        # Base times by priority
        base_times = {
            PriorityLevel.PRIORITY_1_IMMEDIATE: 4,
            PriorityLevel.PRIORITY_2_URGENT: 8,
            PriorityLevel.PRIORITY_3_DELAYED: 12,
            PriorityLevel.PRIORITY_4_NON_EMERGENCY: 20
        }

        return base_times.get(priority, 15)

    def _recommend_hospital(
        self,
        medical: MedicalTriage,
        location: Dict
    ) -> Optional[str]:
        """Recommend appropriate hospital"""
        if medical.triage_category == "immediate":
            return "Level 1 Trauma Center"
        elif "burn" in medical.chief_complaint:
            return "Burn Center"
        elif "pediatric" in medical.chief_complaint or "child" in medical.chief_complaint:
            return "Pediatric Hospital"
        else:
            return "Nearest Emergency Department"

# ===================== QUALITY VALIDATION =====================

class QualityValidator:
    """
    Validates annotation quality and completeness
    """

    def validate_annotation(
        self,
        threat: ThreatAssessment,
        acoustic: AcousticScene,
        info: InformationExtraction,
        dispatch: DispatchRecommendation
    ) -> QualityMetrics:
        """
        Validate quality of the annotation
        """
        issues = []

        # Check completeness
        completeness = self._calculate_completeness(threat, acoustic, info, dispatch)

        # Check confidence
        confidence = self._calculate_overall_confidence(
            threat, acoustic, info, dispatch
        )

        # Check for critical missing information
        if not info.location or not info.location.get("address"):
            issues.append("Missing location information")

        if threat.immediate_danger and not dispatch.recommended_units:
            issues.append("No units recommended for immediate danger")

        # Determine if expert review needed
        requires_expert = (
            threat.threat_type == "active_shooter" or
            threat.immediate_danger or
            len(issues) > 2
        )

        # Determine training value
        training_value = "high" if threat.immediate_danger else "medium"

        return QualityMetrics(
            annotation_completeness=completeness,
            confidence_score=confidence,
            inter_annotator_agreement=None,  # Calculated separately
            requires_expert_review=requires_expert,
            quality_issues=issues,
            training_value=training_value
        )

    def _calculate_completeness(
        self,
        threat: ThreatAssessment,
        acoustic: AcousticScene,
        info: InformationExtraction,
        dispatch: DispatchRecommendation
    ) -> float:
        """Calculate annotation completeness score"""
        required_fields = 0
        completed_fields = 0

        # Threat assessment fields
        required_fields += 3
        if threat.threat_type is not None:
            completed_fields += 1
        if threat.confidence > 0:
            completed_fields += 1
        if threat.time_to_assessment_seconds < 10:
            completed_fields += 1

        # Information extraction fields
        required_fields += 2
        if info.location and info.location.get("address"):
            completed_fields += 1
        if info.caller_name or info.callback_number:
            completed_fields += 1

        # Dispatch recommendation fields
        required_fields += 2
        if dispatch.priority_level:
            completed_fields += 1
        if dispatch.recommended_units:
            completed_fields += 1

        return completed_fields / required_fields if required_fields > 0 else 0

    def _calculate_overall_confidence(
        self,
        threat: ThreatAssessment,
        acoustic: AcousticScene,
        info: InformationExtraction,
        dispatch: DispatchRecommendation
    ) -> float:
        """Calculate overall confidence in annotation"""
        confidences = [threat.confidence]

        # Add location confidence if available
        if info.location:
            confidences.append(info.location.get("confidence", 0.5))

        # Add audio quality as confidence factor
        confidences.append(acoustic.audio_quality_score)

        # Average all confidence scores
        return sum(confidences) / len(confidences) if confidences else 0.5

# ===================== AGGREGATION FOR MULTIPLE ANNOTATORS =====================

class EmergencyAnnotationAggregator:
    """
    Aggregates annotations from multiple annotators for consensus
    """

    def aggregate_annotations(
        self,
        annotations: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Aggregate multiple annotations for the same call

        Args:
            annotations: List of annotations from different annotators

        Returns:
            Consensus annotation
        """
        if not annotations:
            return {}

        if len(annotations) == 1:
            return annotations[0]

        # Aggregate threat assessments (conservative - highest threat wins)
        threat_consensus = self._aggregate_threats(
            [a["threat_assessment"] for a in annotations]
        )

        # Aggregate extracted information (union approach)
        info_consensus = self._aggregate_information(
            [a["extracted_information"] for a in annotations]
        )

        # Aggregate dispatch recommendations (most conservative)
        dispatch_consensus = self._aggregate_dispatch(
            [a["dispatch_recommendation"] for a in annotations]
        )

        # Calculate inter-annotator agreement
        agreement = self._calculate_agreement(annotations)

        # Build consensus annotation
        consensus = {
            "threat_assessment": threat_consensus,
            "extracted_information": info_consensus,
            "dispatch_recommendation": dispatch_consensus,
            "quality_metrics": {
                "inter_annotator_agreement": agreement,
                "annotator_count": len(annotations),
                "requires_expert_review": agreement < 0.80
            }
        }

        return consensus

    def _aggregate_threats(self, threats: List[Dict]) -> Dict:
        """Aggregate threat assessments - conservative approach"""
        # If any annotator says immediate danger, it's immediate danger
        immediate_danger = any(t["immediate_danger"] for t in threats)

        # Collect all weapons mentioned
        all_weapons = []
        for t in threats:
            all_weapons.extend(t.get("weapons_mentioned", []))

        # Most severe violence status
        violence_statuses = [t["violence_occurring"] for t in threats]
        violence_priority = ["active", "threatened", "past", "none"]
        violence_consensus = "none"
        for status in violence_priority:
            if status in violence_statuses:
                violence_consensus = status
                break

        return {
            "immediate_danger": immediate_danger,
            "weapons_mentioned": list(set(all_weapons)),
            "violence_occurring": violence_consensus,
            "confidence": max(t["confidence"] for t in threats)
        }

    def _aggregate_information(self, infos: List[Dict]) -> Dict:
        """Aggregate extracted information - union approach"""
        # Use location with highest confidence
        locations = [i["location"] for i in infos if i.get("location")]
        best_location = None
        if locations:
            best_location = max(locations, key=lambda x: x.get("confidence", 0))

        # Aggregate medical symptoms
        all_symptoms = []
        for i in infos:
            all_symptoms.extend(i.get("medical_symptoms", []))

        return {
            "location": best_location,
            "medical_symptoms": list(set(all_symptoms))
        }

    def _aggregate_dispatch(self, dispatches: List[Dict]) -> Dict:
        """Aggregate dispatch recommendations - most conservative"""
        # Highest priority wins
        priorities = [d["priority_level"] for d in dispatches]
        priority_order = [
            "P1",  # PRIORITY_1_IMMEDIATE
            "P2",  # PRIORITY_2_URGENT
            "P3",  # PRIORITY_3_DELAYED
            "P4"   # PRIORITY_4_NON_EMERGENCY
        ]

        highest_priority = "P4"
        for p in priority_order:
            if p in str(priorities):
                highest_priority = p
                break

        # Union of all recommended units
        all_units = []
        for d in dispatches:
            all_units.extend(d.get("recommended_units", []))

        return {
            "priority_level": highest_priority,
            "recommended_units": list(set(all_units))
        }

    def _calculate_agreement(self, annotations: List[Dict]) -> float:
        """Calculate inter-annotator agreement"""
        # Check agreement on key fields
        agreements = []

        # Check threat agreement
        immediate_dangers = [a["threat_assessment"]["immediate_danger"] for a in annotations]
        threat_agreement = len(set(immediate_dangers)) == 1
        agreements.append(1.0 if threat_agreement else 0.0)

        # Check priority agreement
        priorities = [a["dispatch_recommendation"]["priority_level"] for a in annotations]
        priority_agreement = len(set(str(p) for p in priorities)) == 1
        agreements.append(1.0 if priority_agreement else 0.5)

        return sum(agreements) / len(agreements) if agreements else 0.0

# ===================== MAIN EXECUTION =====================

def create_emergency_annotation_system():
    """
    Initialize the emergency call annotation system
    """
    system = EmergencyCallAnnotationSystem()
    aggregator = EmergencyAnnotationAggregator()

    logger.info("Emergency Call Annotation System initialized")
    logger.info("Configuration loaded with life-critical stakes")

    return system, aggregator

if __name__ == "__main__":
    # Initialize system
    system, aggregator = create_emergency_annotation_system()

    # Example emergency call
    example_metadata = CallMetadata(
        call_id="CALL_2024_911_001",
        timestamp=datetime.now(),
        phone_number="555-0123",
        location_data={"lat": 40.7128, "lon": -74.0060},
        call_duration_seconds=180.5,
        recording_quality_db=45.2
    )

    example_transcript = """
    Dispatcher: 911, what's your emergency?
    Caller: [panicked] Please help! My husband... he's having chest pain and he can't breathe!
    Dispatcher: Ma'am, what's your location?
    Caller: We're at 123 Main Street, apartment 4B. Please hurry!
    Dispatcher: Help is on the way. Is he conscious?
    Caller: Yes, but he's clutching his chest. He takes heart medication.
    [Background: groaning sounds]
    Dispatcher: Keep him calm. Don't give him anything to eat or drink.
    """

    # Perform annotation
    annotation = system.annotate_emergency_call(
        audio_file_path="/path/to/audio.wav",
        transcript=example_transcript,
        metadata=example_metadata,
        annotator_id="DISPATCHER_001"
    )

    # Display results
    print("\n" + "="*60)
    print("EMERGENCY CALL ANNOTATION RESULTS")
    print("="*60)

    print("\n📍 THREAT ASSESSMENT:")
    print(f"  - Immediate Danger: {annotation['threat_assessment']['immediate_danger']}")
    print(f"  - Medical Emergency: {annotation['threat_assessment']['medical_emergency']}")
    print(f"  - Confidence: {annotation['threat_assessment']['confidence']:.2%}")

    print("\n🚨 DISPATCH RECOMMENDATION:")
    print(f"  - Priority: {annotation['dispatch_recommendation']['priority_level']}")
    print(f"  - Units: {', '.join(annotation['dispatch_recommendation']['recommended_units'])}")

    print("\n✅ QUALITY METRICS:")
    print(f"  - Completeness: {annotation['quality_metrics']['annotation_completeness']:.2%}")
    print(f"  - Confidence: {annotation['quality_metrics']['confidence_score']:.2%}")
    print(f"  - Expert Review: {annotation['quality_metrics']['requires_expert_review']}")

    print("\n" + "="*60)
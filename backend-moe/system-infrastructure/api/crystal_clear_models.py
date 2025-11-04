"""
Crystal Clear Data Models
========================

All data models using everyday language that anyone can understand.
No tech jargon, no vague words, just crystal clear naming.
"""

from pydantic import BaseModel, Field, validator
from typing import List, Dict, Any, Optional, Literal
from enum import Enum
from datetime import datetime

# Clear everyday types
class HowUrgent(str, Enum):
    """How urgent the work is"""
    NOT_URGENT = "not_urgent"
    SOMEWHAT_URGENT = "somewhat_urgent"
    VERY_URGENT = "very_urgent"
    EMERGENCY = "emergency"

class WhatKindOfWork(str, Enum):
    """What type of work this is"""
    VIDEO_STUFF = "video_stuff"
    MEDICAL_STUFF = "medical_stuff"
    SAFETY_STUFF = "safety_stuff"
    TRADING_STUFF = "trading_stuff"
    LEGAL_STUFF = "legal_stuff"
    WRITING_STUFF = "writing_stuff"

class HowWorkIsGoing(str, Enum):
    """Current status of the work"""
    WAITING_TO_START = "waiting_to_start"
    SOMEONE_IS_WORKING_ON_IT = "someone_is_working_on_it"
    ALL_DONE = "all_done"
    SOMETHING_WENT_WRONG = "something_went_wrong"
    CLIENT_CANCELLED = "client_cancelled"

class PersonType(str, Enum):
    """What type of worker this is"""
    AI_WORKER = "ai_worker"
    HUMAN_WORKER = "human_worker"

# Main data models
class WorkToDo(BaseModel):
    """Work that a client wants us to do"""
    work_id: str = Field(..., description="What we call this piece of work")
    what_needs_doing: str = Field(..., description="What the client wants done")
    what_kind: WhatKindOfWork = Field(..., description="What type of work this is")
    how_urgent: HowUrgent = Field(default=HowUrgent.SOMEWHAT_URGENT, description="How urgent this work is")
    specific_requirements: Dict[str, Any] = Field(default_factory=dict, description="Specific things the client needs")
    who_asked_for_it: str = Field(..., description="Which client wants this done")
    when_they_need_it: Optional[datetime] = Field(None, description="When the client needs this finished")
    how_much_they_will_pay: Optional[float] = Field(None, ge=0, description="How much client will pay")
    extra_notes: str = Field(default="", description="Any extra information about the work")

    @validator('work_id')
    def work_id_must_have_something(cls, v):
        if not v or not v.strip():
            raise ValueError('Work ID cannot be empty')
        return v.strip()

    @validator('what_needs_doing')
    def what_needs_doing_must_be_clear(cls, v):
        if not v or not v.strip():
            raise ValueError('Must describe what needs doing')
        if len(v.strip()) < 10:
            raise ValueError('Description of work needs to be more detailed')
        return v.strip()

    @validator('specific_requirements')
    def check_if_requirements_make_sense_for_work_type(cls, v, values):
        work_type = values.get('what_kind')
        if work_type == WhatKindOfWork.MEDICAL_STUFF:
            must_have = ['how_accurate_it_needs_to_be', 'privacy_rules_to_follow', 'what_certifications_needed']
            missing = [thing for thing in must_have if thing not in v]
            if missing:
                raise ValueError(f'Medical work needs these things: {missing}')
        elif work_type == WhatKindOfWork.SAFETY_STUFF:
            must_have = ['how_safe_it_needs_to_be', 'how_many_people_should_check_it']
            missing = [thing for thing in must_have if thing not in v]
            if missing:
                raise ValueError(f'Safety work needs these things: {missing}')
        elif work_type == WhatKindOfWork.VIDEO_STUFF:
            must_have = ['video_format', 'what_to_look_for']
            missing = [thing for thing in must_have if thing not in v]
            if missing:
                raise ValueError(f'Video work needs these things: {missing}')
        return v

    class Config:
        schema_extra = {
            "example": {
                "work_id": "analyze_security_video_001",
                "what_needs_doing": "Analyze security camera footage to identify suspicious behavior",
                "what_kind": "video_stuff",
                "how_urgent": "very_urgent",
                "specific_requirements": {
                    "video_format": "mp4",
                    "what_to_look_for": "people acting suspiciously",
                    "how_accurate_it_needs_to_be": 0.95
                },
                "who_asked_for_it": "security_company_abc",
                "when_they_need_it": "2024-10-05T10:00:00Z"
            }
        }

class PersonWhoDoesWork(BaseModel):
    """Someone (AI or human) who can do work for us"""
    person_id: str = Field(..., description="What we call this person")
    person_type: PersonType = Field(..., description="AI worker or human worker")
    their_name: str = Field(..., description="Their actual name")
    what_they_are_good_at: List[str] = Field(..., description="Skills and abilities they have")
    what_certificates_they_have: List[str] = Field(default_factory=list, description="Official certifications")
    are_they_available_right_now: bool = Field(True, description="Can they take on work right now")
    how_good_they_are: float = Field(..., ge=0.0, le=1.0, description="Quality rating: 0 = terrible, 1 = perfect")
    are_they_safety_certified: bool = Field(False, description="Do they have safety certifications")
    how_much_they_cost_per_hour: Optional[float] = Field(None, ge=0, description="Cost per hour")
    how_many_jobs_theyve_done: int = Field(default=0, ge=0, description="Total jobs completed")
    when_they_were_last_active: Optional[datetime] = Field(None, description="When they last did work")
    languages_they_speak: List[str] = Field(default_factory=list, description="Languages they can work in")

    @validator('their_name')
    def name_must_exist(cls, v):
        if not v or not v.strip():
            raise ValueError('Person must have a name')
        return v.strip()

    @validator('what_they_are_good_at')
    def must_be_good_at_something(cls, v):
        if not v or len(v) == 0:
            raise ValueError('Person must be good at something')
        return v

    class Config:
        schema_extra = {
            "example": {
                "person_id": "video_expert_sarah",
                "person_type": "ai_worker",
                "their_name": "Sarah Video Analyzer",
                "what_they_are_good_at": ["analyzing_videos", "finding_objects_in_videos", "detecting_suspicious_behavior"],
                "what_certificates_they_have": ["video_analysis_certificate", "security_clearance"],
                "are_they_available_right_now": True,
                "how_good_they_are": 0.95,
                "are_they_safety_certified": False,
                "how_much_they_cost_per_hour": 50.0
            }
        }

class WhatWeAccomplished(BaseModel):
    """Results of work that was completed"""
    work_id: str = Field(..., description="Which piece of work this is results for")
    who_did_it: str = Field(..., description="Who completed the work")
    what_they_produced: Dict[str, Any] = Field(..., description="The actual results/output")
    how_good_the_work_was: float = Field(..., ge=0.0, le=1.0, description="Quality score for the work")
    how_long_it_took_seconds: float = Field(..., gt=0, description="How long the work took")
    extra_info: Dict[str, Any] = Field(default_factory=dict, description="Additional information")
    when_it_was_finished: datetime = Field(default_factory=datetime.now, description="When work was completed")
    did_client_approve_it: Optional[bool] = Field(None, description="Did the client approve the results")
    any_problems_that_happened: List[str] = Field(default_factory=list, description="Any issues during work")

    class Config:
        schema_extra = {
            "example": {
                "work_id": "analyze_security_video_001",
                "who_did_it": "video_expert_sarah",
                "what_they_produced": {
                    "suspicious_people_found": 3,
                    "locations_of_suspicious_activity": ["parking_lot", "building_entrance"],
                    "confidence_scores": [0.95, 0.87, 0.92]
                },
                "how_good_the_work_was": 0.94,
                "how_long_it_took_seconds": 1800,
                "when_it_was_finished": "2024-10-04T15:30:00Z"
            }
        }

# API request/response models
class ClientWorkOrder(BaseModel):
    """When a client gives us work to do"""
    work_to_do: WorkToDo = Field(..., description="Details of the work")
    where_to_send_updates: Optional[str] = Field(None, description="URL to notify with progress updates")
    client_contact_info: Optional[Dict[str, str]] = Field(None, description="How to reach the client")

class WorkAcceptedResponse(BaseModel):
    """Our response when we accept work from a client"""
    work_id: str = Field(..., description="ID for tracking this work")
    current_status: str = Field(..., description="Current status of the work")
    when_we_think_itll_be_done: Optional[datetime] = Field(None, description="Estimated completion time")
    message_for_client: str = Field(..., description="Message explaining what we'll do")
    how_much_it_will_cost: Optional[float] = Field(None, ge=0, description="Estimated cost")
    who_is_working_on_it: List[str] = Field(default_factory=list, description="People assigned to this work")

class WorkProgressUpdate(BaseModel):
    """Update on how work is progressing"""
    work_id: str = Field(..., description="Which work this update is for")
    current_status: HowWorkIsGoing = Field(..., description="How the work is going")
    how_much_is_done_percent: int = Field(..., ge=0, le=100, description="Percentage complete")
    what_step_we_are_on: str = Field(..., description="Current step in the process")
    final_results: Optional[WhatWeAccomplished] = Field(None, description="Final results if work is done")
    what_went_wrong: Optional[str] = Field(None, description="Problems if something went wrong")
    estimated_time_remaining_minutes: Optional[int] = Field(None, ge=0, description="Time left in minutes")
    who_is_currently_working: List[str] = Field(default_factory=list, description="People currently working")

# Domain-specific models
class VideoAnalysisOrder(BaseModel):
    """Specific requirements for video analysis work"""
    video_id: str = Field(..., description="ID of the video to analyze")
    video_file_location: str = Field(..., description="Where to find the video file")
    what_to_look_for: List[str] = Field(..., description="Things to identify in the video")
    how_accurate_it_needs_to_be: float = Field(default=0.8, ge=0.0, le=1.0, description="Required accuracy")
    what_format_for_results: str = Field(default="json", description="Format for results")
    analyze_entire_video: bool = Field(True, description="Analyze whole video or just samples")

class MedicalAnalysisOrder(BaseModel):
    """Specific requirements for medical analysis work"""
    patient_case_id: str = Field(..., description="ID for the medical case")
    what_medical_data_to_analyze: List[str] = Field(..., description="Types of medical data")
    privacy_level_required: Literal["basic", "hipaa_compliant", "maximum_security"] = Field("hipaa_compliant")
    what_certifications_required: List[str] = Field(..., description="Required medical certifications")
    how_accurate_it_needs_to_be: float = Field(default=0.99, ge=0.95, le=1.0, description="Medical accuracy requirement")
    needs_doctor_review: bool = Field(True, description="Requires review by licensed medical professional")

class SafetyAnalysisOrder(BaseModel):
    """Specific requirements for safety-critical work"""
    safety_case_id: str = Field(..., description="ID for the safety case")
    what_safety_data_to_analyze: List[str] = Field(..., description="Types of safety data")
    safety_level: Literal["medium", "high", "critical"] = Field("high", description="Required safety level")
    how_many_people_must_check: int = Field(default=2, ge=1, description="Number of people who must verify")
    what_safety_standards_to_follow: List[str] = Field(..., description="Safety standards to comply with")
    zero_tolerance_for_errors: bool = Field(True, description="No errors allowed")
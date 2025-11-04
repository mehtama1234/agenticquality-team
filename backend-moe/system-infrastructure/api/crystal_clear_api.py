"""
Crystal Clear API - Everyday Language API Endpoints
=================================================

All API endpoints using everyday language that anyone can understand.
No tech jargon, no vague words, just crystal clear naming.
"""

from fastapi import FastAPI, HTTPException, Depends
from typing import List, Dict, Any, Optional
import logging
from datetime import datetime

# Import our crystal clear models
from crystal_clear_models import (
    WorkToDo, PersonWhoDoesWork, WhatWeAccomplished,
    ClientWorkOrder, WorkAcceptedResponse, WorkProgressUpdate,
    VideoAnalysisOrder, MedicalAnalysisOrder, SafetyAnalysisOrder,
    HowUrgent, WhatKindOfWork, HowWorkIsGoing, PersonType
)

# Import our everyday-named base classes
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', '02-route_work'))
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', '04-check_quality'))

from crystal_clear_base_classes import PersonFinder, WhoWePickedAndWhy
from crystal_clear_base_classes import WorkQualityChecker, WhatWeFoundOut

app = FastAPI(
    title="Crystal Clear Backend MoE API",
    description="An API that uses everyday language anyone can understand",
    version="1.0.0"
)

logger = logging.getLogger(__name__)

# ===== WORK MANAGEMENT ENDPOINTS =====

@app.post("/give-us-work-to-do", response_model=WorkAcceptedResponse)
async def give_us_work_to_do(client_work: ClientWorkOrder):
    """
    When a client gives us work to do.

    This is where clients tell us what work they need done.
    We accept the work and tell them what we'll do about it.
    """
    try:
        work = client_work.work_to_do
        logger.info(f"Client {work.who_asked_for_it} gave us work: {work.work_id}")

        # TODO: Connect to actual work routing system
        estimated_completion = datetime.now()  # Placeholder

        response = WorkAcceptedResponse(
            work_id=work.work_id,
            current_status="waiting_to_start",
            when_we_think_itll_be_done=estimated_completion,
            message_for_client=f"We got your request for {work.what_needs_doing}. We'll start working on it soon!",
            how_much_it_will_cost=work.how_much_they_will_pay,
            who_is_working_on_it=[]
        )

        return response

    except Exception as e:
        logger.error(f"Failed to accept work: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Couldn't accept this work: {str(e)}")


@app.get("/how-is-work-going/{work_id}", response_model=WorkProgressUpdate)
async def how_is_work_going(work_id: str):
    """
    Check how work is progressing.

    Clients can ask us how their work is coming along.
    """
    try:
        # TODO: Connect to actual work tracking system
        logger.info(f"Client asking about work progress: {work_id}")

        # Placeholder response
        update = WorkProgressUpdate(
            work_id=work_id,
            current_status=HowWorkIsGoing.SOMEONE_IS_WORKING_ON_IT,
            how_much_is_done_percent=50,
            what_step_we_are_on="Finding the right people to do this work",
            estimated_time_remaining_minutes=120,
            who_is_currently_working=["ai_worker_video_001"]
        )

        return update

    except Exception as e:
        logger.error(f"Failed to get work progress: {str(e)}")
        raise HTTPException(status_code=404, detail=f"Couldn't find work with ID: {work_id}")


@app.get("/what-work-do-we-have", response_model=List[Dict[str, Any]])
async def what_work_do_we_have(
    work_type: Optional[WhatKindOfWork] = None,
    how_urgent: Optional[HowUrgent] = None,
    status: Optional[HowWorkIsGoing] = None
):
    """
    See what work we currently have.

    Shows all the work we're doing, optionally filtered by type, urgency, or status.
    """
    try:
        # TODO: Connect to actual work database
        logger.info("Getting list of current work")

        # Placeholder response
        work_list = [
            {
                "work_id": "analyze_security_video_001",
                "what_needs_doing": "Analyze security camera footage",
                "what_kind": "video_stuff",
                "how_urgent": "very_urgent",
                "current_status": "someone_is_working_on_it"
            }
        ]

        return work_list

    except Exception as e:
        logger.error(f"Failed to get work list: {str(e)}")
        raise HTTPException(status_code=500, detail="Couldn't get work list")


# ===== PEOPLE MANAGEMENT ENDPOINTS =====

@app.post("/find-people-for-work", response_model=WhoWePickedAndWhy)
async def find_people_for_work(work_request: Dict[str, Any]):
    """
    Find the right people to do specific work.

    This is where we figure out who should do what work based on
    their skills, availability, and what the work requires.
    """
    try:
        logger.info(f"Finding people for work: {work_request.get('work_id', 'unknown')}")

        # TODO: Connect to actual person finder system
        # For now, return a placeholder
        result = WhoWePickedAndWhy(
            people_we_picked=["ai_worker_video_001"],
            how_we_picked_them="skill_matching",
            how_confident_we_are=0.85,
            why_we_picked_them="Found AI worker specialized in video analysis with high rating"
        )

        return result

    except Exception as e:
        logger.error(f"Failed to find people for work: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Couldn't find people for this work: {str(e)}")


@app.get("/who-can-do-work", response_model=List[PersonWhoDoesWork])
async def who_can_do_work(
    work_type: Optional[WhatKindOfWork] = None,
    only_available: bool = True,
    minimum_rating: float = 0.0
):
    """
    See who can do work for us.

    Shows all our people (AI workers and humans) who can do work,
    optionally filtered by work type, availability, and quality rating.
    """
    try:
        logger.info(f"Getting list of people who can do work (type: {work_type})")

        # TODO: Connect to actual people database
        # Placeholder response
        people = [
            PersonWhoDoesWork(
                person_id="ai_worker_video_001",
                person_type=PersonType.AI_WORKER,
                their_name="Sarah Video Analyzer",
                what_they_are_good_at=["analyzing_videos", "finding_objects_in_videos"],
                are_they_available_right_now=True,
                how_good_they_are=0.95,
                how_much_they_cost_per_hour=50.0
            )
        ]

        return people

    except Exception as e:
        logger.error(f"Failed to get people list: {str(e)}")
        raise HTTPException(status_code=500, detail="Couldn't get list of people")


# ===== QUALITY CHECKING ENDPOINTS =====

@app.post("/check-how-good-work-is", response_model=WhatWeFoundOut)
async def check_how_good_work_is(
    work_result: Dict[str, Any],
    what_client_wants: Dict[str, Any]
):
    """
    Check how good completed work is.

    This is where we evaluate finished work to make sure it meets
    the client's requirements and our quality standards.
    """
    try:
        logger.info(f"Checking quality of work: {work_result.get('result_id', 'unknown')}")

        # TODO: Connect to actual quality checking system
        # For now, return a placeholder
        result = WhatWeFoundOut(
            overall_score=0.85,
            how_good_overall="really_good",
            individual_things_we_checked=[],
            is_work_good_enough=True,
            what_we_think="Work quality check GOOD ENOUGH with overall score 85.0%",
            how_to_make_it_better=[]
        )

        return result

    except Exception as e:
        logger.error(f"Failed to check work quality: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Couldn't check work quality: {str(e)}")


# ===== DOMAIN-SPECIFIC WORK ENDPOINTS =====

@app.post("/do-video-work", response_model=WorkAcceptedResponse)
async def do_video_work(video_work: VideoAnalysisOrder):
    """
    Give us video analysis work to do.

    Specialized endpoint for video analysis tasks like
    finding objects, detecting behavior, etc.
    """
    try:
        logger.info(f"Accepting video work: {video_work.video_id}")

        # Convert to standard work format
        work = WorkToDo(
            work_id=f"video_{video_work.video_id}",
            what_needs_doing=f"Analyze video looking for: {', '.join(video_work.what_to_look_for)}",
            what_kind=WhatKindOfWork.VIDEO_STUFF,
            specific_requirements={
                "video_file_location": video_work.video_file_location,
                "what_to_look_for": video_work.what_to_look_for,
                "how_accurate_it_needs_to_be": video_work.how_accurate_it_needs_to_be
            },
            who_asked_for_it="video_client"
        )

        # TODO: Route to video-specific workers
        response = WorkAcceptedResponse(
            work_id=work.work_id,
            current_status="waiting_to_start",
            message_for_client=f"We'll analyze your video looking for: {', '.join(video_work.what_to_look_for)}",
            who_is_working_on_it=["video_specialist_ai"]
        )

        return response

    except Exception as e:
        logger.error(f"Failed to accept video work: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Couldn't accept video work: {str(e)}")


@app.post("/do-medical-work", response_model=WorkAcceptedResponse)
async def do_medical_work(medical_work: MedicalAnalysisOrder):
    """
    Give us medical analysis work to do.

    Specialized endpoint for medical analysis tasks with
    strict compliance and accuracy requirements.
    """
    try:
        logger.info(f"Accepting medical work: {medical_work.patient_case_id}")

        # Convert to standard work format
        work = WorkToDo(
            work_id=f"medical_{medical_work.patient_case_id}",
            what_needs_doing=f"Analyze medical data: {', '.join(medical_work.what_medical_data_to_analyze)}",
            what_kind=WhatKindOfWork.MEDICAL_STUFF,
            specific_requirements={
                "what_medical_data_to_analyze": medical_work.what_medical_data_to_analyze,
                "privacy_level_required": medical_work.privacy_level_required,
                "how_accurate_it_needs_to_be": medical_work.how_accurate_it_needs_to_be,
                "needs_doctor_review": medical_work.needs_doctor_review
            },
            who_asked_for_it="medical_client"
        )

        # TODO: Route to medical-certified workers only
        response = WorkAcceptedResponse(
            work_id=work.work_id,
            current_status="waiting_to_start",
            message_for_client="We'll analyze your medical data with strict compliance and accuracy standards",
            who_is_working_on_it=["medical_certified_ai"]
        )

        return response

    except Exception as e:
        logger.error(f"Failed to accept medical work: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Couldn't accept medical work: {str(e)}")


@app.post("/do-safety-work", response_model=WorkAcceptedResponse)
async def do_safety_work(safety_work: SafetyAnalysisOrder):
    """
    Give us safety-critical work to do.

    Specialized endpoint for safety analysis tasks that
    require zero tolerance for errors.
    """
    try:
        logger.info(f"Accepting safety work: {safety_work.safety_case_id}")

        # Convert to standard work format
        work = WorkToDo(
            work_id=f"safety_{safety_work.safety_case_id}",
            what_needs_doing=f"Analyze safety data: {', '.join(safety_work.what_safety_data_to_analyze)}",
            what_kind=WhatKindOfWork.SAFETY_STUFF,
            specific_requirements={
                "what_safety_data_to_analyze": safety_work.what_safety_data_to_analyze,
                "safety_level": safety_work.safety_level,
                "how_many_people_must_check": safety_work.how_many_people_must_check,
                "zero_tolerance_for_errors": safety_work.zero_tolerance_for_errors
            },
            who_asked_for_it="safety_client"
        )

        # TODO: Route to safety-certified workers with redundancy
        response = WorkAcceptedResponse(
            work_id=work.work_id,
            current_status="waiting_to_start",
            message_for_client="We'll analyze your safety data with multiple certified experts and zero error tolerance",
            who_is_working_on_it=["safety_expert_1", "safety_expert_2"]
        )

        return response

    except Exception as e:
        logger.error(f"Failed to accept safety work: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Couldn't accept safety work: {str(e)}")


# ===== SYSTEM STATUS ENDPOINTS =====

@app.get("/how-is-our-system-doing")
async def how_is_our_system_doing():
    """
    Check how our system is doing.

    Shows overall system health, work statistics, and
    performance metrics in everyday language.
    """
    try:
        # TODO: Connect to actual system monitoring
        system_status = {
            "overall_health": "everything_working_well",
            "work_statistics": {
                "total_work_items": 156,
                "work_being_done_right_now": 23,
                "work_finished_today": 45,
                "work_waiting_to_start": 12
            },
            "people_statistics": {
                "ai_workers_available": 45,
                "human_workers_available": 12,
                "people_working_right_now": 23
            },
            "quality_statistics": {
                "average_work_quality_today": 0.87,
                "work_that_passed_quality_check": 42,
                "work_that_failed_quality_check": 3
            }
        }

        return system_status

    except Exception as e:
        logger.error(f"Failed to get system status: {str(e)}")
        raise HTTPException(status_code=500, detail="Couldn't check system status")


# ===== HEALTH CHECK =====

@app.get("/are-we-working")
async def are_we_working():
    """
    Simple health check to see if the API is working.
    """
    return {"status": "yes_we_are_working", "message": "API is up and running!"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
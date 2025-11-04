#!/usr/bin/env python3
"""
Hybrid Naming System Implementation
===================================

Practical implementation of the hybrid naming approach:
- Business-friendly but shorter names
- Clear workflow through folder structure
- Familiar patterns for developers
- Still immediately understandable

BEST OF BOTH WORLDS!
"""

import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ==================================================
# WORK/ - Work requests and orchestration
# ==================================================

class WorkRequest:
    """
    work/requests/WorkRequest

    Someone asked for work to be done - shorter but still clear.
    Business-friendly concept, developer-friendly name.
    """

    def __init__(self, work_type: str, quality_needed: float,
                 data: Dict[str, Any], requester: str):
        self.work_type = work_type
        self.quality_needed = quality_needed
        self.data = data
        self.requester = requester
        self.requested_at = datetime.now()
        self.request_id = f"work_{int(self.requested_at.timestamp())}"

    def describe(self) -> str:
        return f"{self.requester} needs: {self.work_type} (quality: {self.quality_needed:.1%})"


class WorkResult:
    """
    work/results/WorkResult

    How the work turned out - clear and concise.
    """

    def __init__(self, success: bool, quality: float, worker: str,
                 duration: float, issues: List[str], output: Dict[str, Any]):
        self.success = success
        self.quality = quality
        self.worker = worker
        self.duration = duration
        self.issues = issues
        self.output = output
        self.completed_at = datetime.now()

    def summary(self) -> str:
        if self.success:
            return f"✅ {self.worker} completed work with {self.quality:.1%} quality in {self.duration:.1f}min"
        else:
            issue = self.issues[0] if self.issues else "unknown issue"
            return f"❌ Work failed: {issue}"


class JobManager:
    """
    work/dispatch/JobManager

    The main orchestrator - familiar "Manager" pattern.
    Figures out who should do what work.
    """

    def __init__(self):
        self.talent_pool = TalentPool()
        self.work_history = []
        logger.info("🎯 JobManager ready to dispatch work")

    async def process_request(self, request: WorkRequest) -> WorkResult:
        """Process a work request from start to finish"""
        logger.info(f"📥 Processing: {request.describe()}")

        # Find available workers
        workers = self.talent_pool.find_workers_for(request.work_type)

        if not workers:
            return WorkResult(
                success=False, quality=0.0, worker="none",
                duration=0, issues=["No workers available for this work type"],
                output={}
            )

        # Select best worker
        best_worker = self._select_best_worker(workers, request)
        logger.info(f"👤 Assigned to: {best_worker.name}")

        # Execute work
        result = await best_worker.execute(request)

        # Record history
        self.work_history.append({
            'request': request,
            'worker': best_worker,
            'result': result,
            'timestamp': datetime.now()
        })

        return result

    def add_worker(self, worker, skills: List[str]):
        """Add a worker to our talent pool"""
        self.talent_pool.add_worker(worker, skills)

    def _select_best_worker(self, workers, request):
        """Simple selection - pick first available worker"""
        return workers[0]


# ==================================================
# TALENT/ - Workers, experts, and teams
# ==================================================

class WorkerAgent:
    """
    talent/base/WorkerAgent

    Base class for anyone who can do work.
    Clear role-based naming.
    """

    def __init__(self, name: str, skills: List[str]):
        self.name = name
        self.skills = skills

    async def execute(self, request: WorkRequest) -> WorkResult:
        """Execute work - implemented by specific worker types"""
        raise NotImplementedError("Each worker implements their own execution")


class ExpertAgent(WorkerAgent):
    """
    talent/experts/ExpertAgent

    Individual expert who specializes in specific work.
    Combines business concept (Expert) with tech pattern (Agent).
    """

    def __init__(self, name: str, specialty: str, skill_level: float):
        super().__init__(name, [specialty])
        self.specialty = specialty
        self.skill_level = skill_level

    async def execute(self, request: WorkRequest) -> WorkResult:
        logger.info(f"🎯 {self.name} executing: {request.work_type}")

        # Simulate expert work
        await asyncio.sleep(0.1)

        return WorkResult(
            success=True,
            quality=self.skill_level,
            worker=self.name,
            duration=2.0,
            issues=[],
            output={
                "expert_work": f"Completed by {self.specialty} expert",
                "skill_level": self.skill_level,
                "notes": f"Work done according to {self.specialty} standards"
            }
        )


class TeamAgent(WorkerAgent):
    """
    talent/teams/TeamAgent

    Team that handles complex multi-step work.
    """

    def __init__(self, name: str, focus_area: str, members: List[str]):
        super().__init__(name, [focus_area])
        self.focus_area = focus_area
        self.members = members

    async def execute(self, request: WorkRequest) -> WorkResult:
        logger.info(f"👥 {self.name} team executing: {request.work_type}")

        # Simulate team work
        await asyncio.sleep(0.15)

        return WorkResult(
            success=True,
            quality=0.90,
            worker=self.name,
            duration=5.0,
            issues=[],
            output={
                "team_work": f"Completed by {self.focus_area} team",
                "members_involved": len(self.members),
                "process": "Standard team workflow followed"
            }
        )


class TalentPool:
    """
    talent/registry/TalentPool

    Directory of all available workers.
    Business-friendly name that's still developer-familiar.
    """

    def __init__(self):
        self.workers = {}
        self.skill_index = {}
        logger.info("📁 TalentPool initialized")

    def add_worker(self, worker: WorkerAgent, skills: List[str]):
        """Add a worker to the talent pool"""
        self.workers[worker.name] = worker

        for skill in skills:
            if skill not in self.skill_index:
                self.skill_index[skill] = []
            self.skill_index[skill].append(worker.name)

        logger.info(f"👥 Added {worker.name} with skills: {', '.join(skills)}")

    def find_workers_for(self, work_type: str) -> List[WorkerAgent]:
        """Find workers who can handle this type of work"""
        if work_type not in self.skill_index:
            return []

        worker_names = self.skill_index[work_type]
        return [self.workers[name] for name in worker_names if name in self.workers]


# ==================================================
# SERVICES/ - Types of work we can do
# ==================================================

class ServiceProvider:
    """
    services/base/ServiceProvider

    Base class for different types of services we offer.
    Clear business terminology.
    """

    def __init__(self, service_name: str, capabilities: List[str]):
        self.service_name = service_name
        self.capabilities = capabilities


class VideoAnalysisService(ServiceProvider):
    """
    services/video/VideoAnalysisService

    Handles all video-related work.
    Domain-specific but clear naming.
    """

    def __init__(self):
        super().__init__(
            "Video Analysis",
            ["safety_analysis", "quality_check", "content_review"]
        )


class DataProcessingService(ServiceProvider):
    """
    services/data/DataProcessingService

    Handles data analysis and processing work.
    """

    def __init__(self):
        super().__init__(
            "Data Processing",
            ["data_analysis", "quality_metrics", "report_generation"]
        )


# ==================================================
# PLATFORM/ - Technical infrastructure
# ==================================================

class SystemEngine:
    """
    platform/core/SystemEngine

    Core system that connects everything.
    Short but clear - everyone knows what an "engine" does.
    """

    def __init__(self):
        self.status = "operational"
        self.components = ["routing", "storage", "monitoring", "validation"]

    def health_check(self) -> Dict[str, Any]:
        return {
            "status": self.status,
            "components": self.components,
            "timestamp": datetime.now().isoformat()
        }


class QualityGate:
    """
    platform/quality/QualityGate

    Checks if work meets quality requirements.
    Clear metaphor - "gate" that work must pass through.
    """

    def __init__(self):
        pass

    def validate_work(self, result: WorkResult, requirements: Dict[str, Any]) -> bool:
        """Check if work result meets quality requirements"""
        min_quality = requirements.get('min_quality', 0.8)
        return result.success and result.quality >= min_quality


# ==================================================
# GATEWAYS/ - External interfaces
# ==================================================

class ClientAPI:
    """
    gateways/client/ClientAPI

    How clients interact with our system.
    Clear business interface naming.
    """

    def __init__(self, job_manager: JobManager):
        self.job_manager = job_manager

    async def submit_work(self, work_type: str, quality_needed: float,
                         data: Dict[str, Any], client_id: str) -> Dict[str, Any]:
        """Client submits work request"""
        request = WorkRequest(work_type, quality_needed, data, client_id)
        result = await self.job_manager.process_request(request)

        return {
            "request_id": request.request_id,
            "success": result.success,
            "quality": result.quality,
            "worker": result.worker,
            "duration": result.duration,
            "output": result.output
        }


# ==================================================
# DEMONSTRATION
# ==================================================

async def demonstrate_hybrid_system():
    """Demonstrate the hybrid naming system in action"""

    print("🔀 HYBRID NAMING SYSTEM DEMONSTRATION")
    print("=" * 50)
    print("Business-friendly + Developer-practical naming!")
    print("=" * 50)

    # Create the system
    print("\n1️⃣ Setting up hybrid system...")
    job_manager = JobManager()
    client_api = ClientAPI(job_manager)
    system_engine = SystemEngine()
    quality_gate = QualityGate()

    # Add workers using clear names
    print("\n2️⃣ Adding workers to TalentPool...")

    quality_expert = ExpertAgent(
        name="Quality Expert Sarah",
        specialty="quality_analysis",
        skill_level=0.95
    )

    video_team = TeamAgent(
        name="Video Analysis Team",
        focus_area="video_safety_analysis",
        members=["Alice", "Bob", "Charlie"]
    )

    data_expert = ExpertAgent(
        name="Data Expert Mike",
        specialty="data_processing",
        skill_level=0.92
    )

    job_manager.add_worker(quality_expert, ["quality_analysis"])
    job_manager.add_worker(video_team, ["video_safety_analysis"])
    job_manager.add_worker(data_expert, ["data_processing"])

    print(f"✅ Added 3 workers to TalentPool")

    # Test the system
    print("\n3️⃣ Testing hybrid system workflow...")

    test_requests = [
        {
            "work_type": "quality_analysis",
            "quality_needed": 0.95,
            "data": {"report": "metrics.json"},
            "client": "Business Manager"
        },
        {
            "work_type": "video_safety_analysis",
            "quality_needed": 0.90,
            "data": {"video": "driving.mp4"},
            "client": "Safety Director"
        },
        {
            "work_type": "data_processing",
            "quality_needed": 0.88,
            "data": {"dataset": "customer_data.csv"},
            "client": "Data Analyst"
        }
    ]

    results = []
    for i, req in enumerate(test_requests, 1):
        print(f"\n   {i}. {req['client']} requests {req['work_type']}")

        result = await client_api.submit_work(
            req['work_type'], req['quality_needed'],
            req['data'], req['client']
        )
        results.append(result)

        if result['success']:
            print(f"      ✅ Completed by {result['worker']} with {result['quality']:.1%} quality")
        else:
            print(f"      ❌ Failed")

    # System overview
    print(f"\n4️⃣ Hybrid System Overview:")
    print("=" * 35)

    successful = sum(1 for r in results if r['success'])
    print(f"   📊 Requests processed: {len(results)}")
    print(f"   ✅ Successfully completed: {successful}/{len(results)}")
    print(f"   🎯 System health: {system_engine.health_check()['status']}")

    print(f"\n🎉 HYBRID SYSTEM WORKING PERFECTLY!")
    print("=" * 45)
    print("✨ HYBRID NAMING BENEFITS ACHIEVED:")
    print("   ✅ Business-friendly: work/, talent/, services/")
    print("   ✅ Developer-practical: WorkRequest, JobManager, ExpertAgent")
    print("   ✅ Clear workflow: Client → JobManager → TalentPool → Workers")
    print("   ✅ Familiar patterns: Manager, Agent, Service, Gateway")
    print("   ✅ Easy to type and remember")
    print("   ✅ Still immediately understandable")

    return {
        "requests_processed": len(results),
        "success_rate": successful / len(results),
        "naming_style": "hybrid_business_developer",
        "clarity": "high",
        "practicality": "high"
    }


if __name__ == "__main__":
    asyncio.run(demonstrate_hybrid_system())
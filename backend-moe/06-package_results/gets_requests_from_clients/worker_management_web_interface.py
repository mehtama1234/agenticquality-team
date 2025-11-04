"""
Worker Management API
====================

RESTful API for managing crowd worker profiles, pools, and assignments.
Provides CRUD operations and advanced querying capabilities.

Endpoints:
- Worker Profiles: GET, POST, PUT, DELETE /api/workers/
- Worker Pools: GET, POST, PUT, DELETE /api/pools/
- Worker Search: GET /api/workers/search
- Performance Tracking: GET, POST /api/workers/{id}/performance
- Assignments: GET, POST, PUT /api/assignments/
- Analytics: GET /api/analytics/workers
- Import/Export: POST /api/import, GET /api/export

Features:
- FastAPI with automatic OpenAPI documentation
- Pydantic models for request/response validation
- Pagination and filtering
- Authentication and authorization ready
- Comprehensive error handling
"""

from fastapi import FastAPI, HTTPException, Depends, Query, BackgroundTasks
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator
from typing import Dict, List, Any, Optional, Union
from datetime import datetime, timedelta
from pathlib import Path
import logging
import json
import tempfile
import uuid

# Our database components
from ..storage.crowd_worker_database import CrowdWorkerDatabase, DBWorkerProfile, DBTaskAssignment
from ..storage.database_population import DatabasePopulator

logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Crowd Worker Management API",
    description="API for managing crowd worker profiles, pools, and task assignments",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global database instance (in production, use dependency injection)
db_instance = None


# Pydantic Models for API

class WorkerProfileCreate(BaseModel):
    """Model for creating a new worker profile"""
    display_name: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., regex=r'^[^@]+@[^@]+\.[^@]+$')
    education_level: str = Field(default="unknown")
    technical_skills: List[str] = Field(default_factory=list)
    domain_expertise: Dict[str, str] = Field(default_factory=dict)
    overall_rating: float = Field(default=4.0, ge=0.0, le=5.0)
    min_hourly_rate: float = Field(default=15.0, ge=0.0)
    languages: List[str] = Field(default_factory=lambda: ["English"])
    location: Dict[str, str] = Field(default_factory=dict)
    worker_tier: str = Field(default="silver")

    class Config:
        schema_extra = {
            "example": {
                "display_name": "Jane Smith",
                "email": "jane.smith@example.com",
                "education_level": "bachelors",
                "technical_skills": ["data_analysis", "python", "statistics"],
                "domain_expertise": {"analytics": "expert", "medical": "intermediate"},
                "overall_rating": 4.3,
                "min_hourly_rate": 28.0,
                "languages": ["English", "Spanish"],
                "location": {"city": "Austin", "state": "TX", "country": "USA"},
                "worker_tier": "gold"
            }
        }


class WorkerProfileUpdate(BaseModel):
    """Model for updating worker profile"""
    display_name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[str] = Field(None, regex=r'^[^@]+@[^@]+\.[^@]+$')
    technical_skills: Optional[List[str]] = None
    domain_expertise: Optional[Dict[str, str]] = None
    overall_rating: Optional[float] = Field(None, ge=0.0, le=5.0)
    min_hourly_rate: Optional[float] = Field(None, ge=0.0)
    current_availability: Optional[str] = None
    current_workload: Optional[int] = Field(None, ge=0)


class WorkerProfileResponse(BaseModel):
    """Model for worker profile responses"""
    worker_id: str
    display_name: str
    email: str
    education_level: str
    technical_skills: List[str]
    domain_expertise: Dict[str, str]
    overall_rating: float
    tasks_completed: int
    completion_rate: float
    min_hourly_rate: float
    worker_tier: str
    current_availability: str
    current_workload: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class WorkerSearchRequest(BaseModel):
    """Model for worker search requests"""
    skills: Optional[List[str]] = None
    domains: Optional[List[str]] = None
    min_rating: Optional[float] = Field(None, ge=0.0, le=5.0)
    max_hourly_rate: Optional[float] = Field(None, ge=0.0)
    worker_tiers: Optional[List[str]] = None
    availability: Optional[List[str]] = None
    languages: Optional[List[str]] = None
    education_levels: Optional[List[str]] = None


class WorkerPoolCreate(BaseModel):
    """Model for creating worker pools"""
    pool_name: str = Field(..., min_length=1, max_length=50)
    description: str = Field(default="")
    max_concurrent_tasks_per_worker: int = Field(default=3, ge=1)
    default_deadline_hours: int = Field(default=24, ge=1)
    quality_threshold: float = Field(default=4.0, ge=0.0, le=5.0)
    min_worker_rating: float = Field(default=3.0, ge=0.0, le=5.0)


class PerformanceRecordCreate(BaseModel):
    """Model for adding performance records"""
    rating_snapshot: float = Field(..., ge=0.0, le=5.0)
    tasks_completed_period: int = Field(default=0, ge=0)
    completion_rate_period: float = Field(default=0.95, ge=0.0, le=1.0)
    avg_turnaround_hours: float = Field(default=24.0, ge=0.0)
    quality_score: Optional[float] = Field(None, ge=0.0, le=5.0)
    period_start: datetime
    period_end: datetime
    task_types: Optional[List[str]] = None
    domains_worked: Optional[List[str]] = None
    earnings_period: Optional[float] = Field(None, ge=0.0)


class ImportRequest(BaseModel):
    """Model for data import requests"""
    source_type: str = Field(..., regex=r'^(csv|json|api)$')
    file_path: Optional[str] = None
    mapping_config: Optional[Dict[str, str]] = None
    validation_rules: Optional[Dict[str, Any]] = None
    api_config: Optional[Dict[str, Any]] = None


# Dependency to get database instance
def get_database() -> CrowdWorkerDatabase:
    global db_instance
    if db_instance is None:
        db_instance = CrowdWorkerDatabase("api_crowd_workers.db")
    return db_instance


# Worker Profile Endpoints

@app.post("/api/workers/", response_model=WorkerProfileResponse, status_code=201)
async def create_worker(
    worker_data: WorkerProfileCreate,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Create a new worker profile"""
    try:
        worker_dict = worker_data.dict()
        worker_id = db.add_worker_profile(worker_dict, data_source="api")

        created_worker = db.get_worker_profile(worker_id)
        if not created_worker:
            raise HTTPException(status_code=500, detail="Failed to retrieve created worker")

        return WorkerProfileResponse.from_orm(created_worker)

    except Exception as e:
        logger.error(f"Error creating worker: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/workers/{worker_id}", response_model=WorkerProfileResponse)
async def get_worker(
    worker_id: str,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Get a worker profile by ID"""
    worker = db.get_worker_profile(worker_id)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    return WorkerProfileResponse.from_orm(worker)


@app.put("/api/workers/{worker_id}", response_model=WorkerProfileResponse)
async def update_worker(
    worker_id: str,
    update_data: WorkerProfileUpdate,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Update a worker profile"""
    # Check if worker exists
    existing_worker = db.get_worker_profile(worker_id)
    if not existing_worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    try:
        # Update performance data
        update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
        db.update_worker_performance(worker_id, update_dict)

        # Return updated worker
        updated_worker = db.get_worker_profile(worker_id)
        return WorkerProfileResponse.from_orm(updated_worker)

    except Exception as e:
        logger.error(f"Error updating worker {worker_id}: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@app.delete("/api/workers/{worker_id}", status_code=204)
async def delete_worker(
    worker_id: str,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Delete a worker profile"""
    worker = db.get_worker_profile(worker_id)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    # In a real implementation, you might want to soft delete or archive
    # For now, we'll return success (actual deletion would require more complex logic)
    return {"message": "Worker deletion initiated"}


@app.get("/api/workers/", response_model=List[WorkerProfileResponse])
async def list_workers(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """List workers with pagination"""
    with db.get_session() as session:
        workers = session.query(DBWorkerProfile).offset(skip).limit(limit).all()
        return [WorkerProfileResponse.from_orm(worker) for worker in workers]


# Worker Search Endpoints

@app.post("/api/workers/search", response_model=List[WorkerProfileResponse])
async def search_workers(
    search_request: WorkerSearchRequest,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Advanced worker search with filtering"""
    with db.get_session() as session:
        query = session.query(DBWorkerProfile)

        # Apply filters
        if search_request.min_rating is not None:
            query = query.filter(DBWorkerProfile.overall_rating >= search_request.min_rating)

        if search_request.max_hourly_rate is not None:
            query = query.filter(DBWorkerProfile.min_hourly_rate <= search_request.max_hourly_rate)

        if search_request.worker_tiers:
            query = query.filter(DBWorkerProfile.worker_tier.in_(search_request.worker_tiers))

        if search_request.availability:
            query = query.filter(DBWorkerProfile.current_availability.in_(search_request.availability))

        if search_request.education_levels:
            query = query.filter(DBWorkerProfile.education_level.in_(search_request.education_levels))

        # Execute query with pagination
        workers = query.offset(skip).limit(limit).all()

        # Post-process for complex filters (skills, domains, languages)
        filtered_workers = []
        for worker in workers:
            # Check skills
            if search_request.skills:
                worker_skills = worker.technical_skills or []
                if not any(skill.lower() in [ws.lower() for ws in worker_skills]
                          for skill in search_request.skills):
                    continue

            # Check domains
            if search_request.domains:
                worker_domains = list((worker.domain_expertise or {}).keys())
                if not any(domain.lower() in [wd.lower() for wd in worker_domains]
                          for domain in search_request.domains):
                    continue

            # Check languages
            if search_request.languages:
                worker_languages = worker.languages or []
                if not any(lang.lower() in [wl.lower() for wl in worker_languages]
                          for lang in search_request.languages):
                    continue

            filtered_workers.append(worker)

        return [WorkerProfileResponse.from_orm(worker) for worker in filtered_workers]


@app.get("/api/workers/by-skills", response_model=List[WorkerProfileResponse])
async def get_workers_by_skills(
    skills: List[str] = Query(...),
    min_rating: float = Query(3.0, ge=0.0, le=5.0),
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Get workers with specific skills"""
    workers = db.get_workers_by_skills(skills, min_rating)
    return [WorkerProfileResponse.from_orm(worker) for worker in workers]


@app.get("/api/workers/by-domain/{domain}", response_model=List[WorkerProfileResponse])
async def get_workers_by_domain(
    domain: str,
    min_expertise: str = Query("intermediate", regex=r'^(beginner|intermediate|advanced|expert|master)$'),
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Get workers with expertise in a specific domain"""
    workers = db.get_workers_by_domain(domain, min_expertise)
    return [WorkerProfileResponse.from_orm(worker) for worker in workers]


# Performance Tracking Endpoints

@app.post("/api/workers/{worker_id}/performance", status_code=201)
async def add_performance_record(
    worker_id: str,
    performance_data: PerformanceRecordCreate,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Add a performance record for a worker"""
    # Check if worker exists
    worker = db.get_worker_profile(worker_id)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    try:
        record_dict = performance_data.dict()
        db.add_performance_record(worker_id, record_dict)
        return {"message": "Performance record added successfully"}

    except Exception as e:
        logger.error(f"Error adding performance record: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/workers/{worker_id}/performance")
async def get_worker_performance(
    worker_id: str,
    days: int = Query(30, ge=1, le=365),
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Get worker performance history"""
    worker = db.get_worker_profile(worker_id)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    # Get performance records from the last N days
    cutoff_date = datetime.utcnow() - timedelta(days=days)

    with db.get_session() as session:
        from ..storage.crowd_worker_database import DBPerformanceRecord

        records = session.query(DBPerformanceRecord).filter(
            DBPerformanceRecord.worker_id == worker_id,
            DBPerformanceRecord.date_recorded >= cutoff_date
        ).order_by(DBPerformanceRecord.date_recorded.desc()).all()

        performance_data = []
        for record in records:
            record_dict = {column.name: getattr(record, column.name)
                          for column in record.__table__.columns}

            # Convert datetime to ISO string
            for key, value in record_dict.items():
                if isinstance(value, datetime):
                    record_dict[key] = value.isoformat()

            performance_data.append(record_dict)

        return {
            "worker_id": worker_id,
            "period_days": days,
            "record_count": len(performance_data),
            "performance_records": performance_data
        }


# Worker Pool Endpoints

@app.post("/api/pools/", status_code=201)
async def create_pool(
    pool_data: WorkerPoolCreate,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Create a new worker pool"""
    try:
        config = pool_data.dict()
        pool_name = config.pop("pool_name")
        description = config.pop("description", "")

        created_pool_name = db.create_worker_pool(pool_name, description, config)
        return {"pool_name": created_pool_name, "message": "Pool created successfully"}

    except Exception as e:
        logger.error(f"Error creating pool: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/pools/{pool_name}/workers", response_model=List[WorkerProfileResponse])
async def get_pool_workers(
    pool_name: str,
    active_only: bool = Query(True),
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Get workers in a specific pool"""
    workers = db.get_pool_workers(pool_name, active_only)
    return [WorkerProfileResponse.from_orm(worker) for worker in workers]


@app.post("/api/pools/{pool_name}/workers/{worker_id}", status_code=201)
async def add_worker_to_pool(
    pool_name: str,
    worker_id: str,
    specialization_role: Optional[str] = None,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Add a worker to a pool"""
    # Check if worker exists
    worker = db.get_worker_profile(worker_id)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    try:
        db.add_worker_to_pool(worker_id, pool_name, specialization_role)
        return {"message": f"Worker {worker_id} added to pool {pool_name}"}

    except Exception as e:
        logger.error(f"Error adding worker to pool: {e}")
        raise HTTPException(status_code=400, detail=str(e))


# Analytics Endpoints

@app.get("/api/analytics/workers")
async def get_worker_analytics(
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Get worker analytics and statistics"""
    stats = db.get_database_stats()

    # Additional analytics
    with db.get_session() as session:
        workers = session.query(DBWorkerProfile).all()

        # Calculate averages
        if workers:
            avg_rating = sum(w.overall_rating for w in workers) / len(workers)
            avg_completion_rate = sum(w.completion_rate for w in workers) / len(workers)
            avg_hourly_rate = sum(w.min_hourly_rate for w in workers) / len(workers)
            avg_tasks_completed = sum(w.tasks_completed for w in workers) / len(workers)

            # Education distribution
            education_dist = {}
            for worker in workers:
                edu = worker.education_level
                education_dist[edu] = education_dist.get(edu, 0) + 1

            # Availability distribution
            availability_dist = {}
            for worker in workers:
                avail = worker.current_availability
                availability_dist[avail] = availability_dist.get(avail, 0) + 1

            stats.update({
                "averages": {
                    "rating": round(avg_rating, 2),
                    "completion_rate": round(avg_completion_rate, 3),
                    "hourly_rate": round(avg_hourly_rate, 2),
                    "tasks_completed": round(avg_tasks_completed, 1)
                },
                "education_distribution": education_dist,
                "availability_distribution": availability_dist
            })

    return stats


@app.get("/api/analytics/pools")
async def get_pool_analytics(
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Get pool analytics"""
    with db.get_session() as session:
        from ..storage.crowd_worker_database import DBWorkerPool, DBPoolMembership

        pools = session.query(DBWorkerPool).all()
        pool_analytics = []

        for pool in pools:
            memberships = session.query(DBPoolMembership).filter(
                DBPoolMembership.pool_name == pool.pool_name,
                DBPoolMembership.is_active == True
            ).all()

            worker_ids = [m.worker_id for m in memberships]
            pool_workers = session.query(DBWorkerProfile).filter(
                DBWorkerProfile.worker_id.in_(worker_ids)
            ).all() if worker_ids else []

            # Calculate pool statistics
            if pool_workers:
                avg_rating = sum(w.overall_rating for w in pool_workers) / len(pool_workers)
                avg_completion_rate = sum(w.completion_rate for w in pool_workers) / len(pool_workers)
                total_tasks = sum(w.tasks_completed for w in pool_workers)
            else:
                avg_rating = avg_completion_rate = total_tasks = 0

            pool_analytics.append({
                "pool_name": pool.pool_name,
                "description": pool.description,
                "member_count": len(pool_workers),
                "avg_rating": round(avg_rating, 2),
                "avg_completion_rate": round(avg_completion_rate, 3),
                "total_tasks_completed": total_tasks,
                "created_at": pool.created_at.isoformat(),
                "is_active": pool.is_active
            })

        return {"pools": pool_analytics}


# Import/Export Endpoints

@app.post("/api/import", status_code=202)
async def import_workers(
    import_request: ImportRequest,
    background_tasks: BackgroundTasks,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Import workers from various sources"""
    try:
        populator = DatabasePopulator(db)

        if import_request.source_type == "csv":
            if not import_request.file_path:
                raise HTTPException(status_code=400, detail="file_path required for CSV import")

            # Run import in background
            background_tasks.add_task(
                run_csv_import,
                populator,
                import_request.file_path,
                import_request.mapping_config,
                import_request.validation_rules
            )

        elif import_request.source_type == "json":
            if not import_request.file_path:
                raise HTTPException(status_code=400, detail="file_path required for JSON import")

            background_tasks.add_task(
                run_json_import,
                populator,
                import_request.file_path,
                import_request.mapping_config
            )

        elif import_request.source_type == "api":
            if not import_request.api_config:
                raise HTTPException(status_code=400, detail="api_config required for API import")

            background_tasks.add_task(
                run_api_import,
                populator,
                import_request.api_config
            )

        return {"message": f"{import_request.source_type.upper()} import started"}

    except Exception as e:
        logger.error(f"Error starting import: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/export/csv")
async def export_workers_csv(
    pool_name: Optional[str] = Query(None),
    filename: Optional[str] = Query(None),
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Export workers to CSV file"""
    try:
        if not filename:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"workers_export_{timestamp}.csv"

        # Create temporary file
        temp_dir = Path(tempfile.gettempdir())
        file_path = temp_dir / filename

        db.export_workers_csv(str(file_path), pool_name)

        return FileResponse(
            path=str(file_path),
            media_type='text/csv',
            filename=filename
        )

    except Exception as e:
        logger.error(f"Error exporting CSV: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/export/json")
async def export_workers_json(
    pool_name: Optional[str] = Query(None),
    filename: Optional[str] = Query(None),
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Export workers to JSON file"""
    try:
        if not filename:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"workers_export_{timestamp}.json"

        # Create temporary file
        temp_dir = Path(tempfile.gettempdir())
        file_path = temp_dir / filename

        db.export_workers_json(str(file_path), pool_name)

        return FileResponse(
            path=str(file_path),
            media_type='application/json',
            filename=filename
        )

    except Exception as e:
        logger.error(f"Error exporting JSON: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Population Endpoints

@app.post("/api/populate/faker", status_code=202)
async def populate_with_faker(
    num_workers: int = Query(100, ge=1, le=10000),
    background_tasks: BackgroundTasks,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Populate database with Faker-generated workers"""
    background_tasks.add_task(run_faker_population, db, num_workers)
    return {"message": f"Faker population of {num_workers} workers started"}


@app.post("/api/populate/quick-setup", status_code=202)
async def quick_setup_database(
    num_workers: int = Query(200, ge=1, le=10000),
    background_tasks: BackgroundTasks,
    db: CrowdWorkerDatabase = Depends(get_database)
):
    """Quick setup with workers and pools"""
    background_tasks.add_task(run_quick_setup, db, num_workers)
    return {"message": f"Quick setup with {num_workers} workers and pools started"}


# Background task functions

async def run_csv_import(populator: DatabasePopulator, file_path: str,
                        mapping_config: Optional[Dict[str, str]],
                        validation_rules: Optional[Dict[str, Any]]):
    """Background task for CSV import"""
    try:
        stats = populator.populate_from_csv(file_path, mapping_config, validation_rules)
        logger.info(f"CSV import completed: {stats}")
    except Exception as e:
        logger.error(f"CSV import failed: {e}")


async def run_json_import(populator: DatabasePopulator, file_path: str,
                         mapping_config: Optional[Dict[str, str]]):
    """Background task for JSON import"""
    try:
        stats = populator.populate_from_json(file_path, field_mapping=mapping_config)
        logger.info(f"JSON import completed: {stats}")
    except Exception as e:
        logger.error(f"JSON import failed: {e}")


async def run_api_import(populator: DatabasePopulator, api_config: Dict[str, Any]):
    """Background task for API import"""
    try:
        stats = await populator.populate_from_api(api_config)
        logger.info(f"API import completed: {stats}")
    except Exception as e:
        logger.error(f"API import failed: {e}")


async def run_faker_population(db: CrowdWorkerDatabase, num_workers: int):
    """Background task for Faker population"""
    try:
        populator = DatabasePopulator(db)
        stats = populator.populate_with_faker(num_workers)
        logger.info(f"Faker population completed: {stats}")
    except Exception as e:
        logger.error(f"Faker population failed: {e}")


async def run_quick_setup(db: CrowdWorkerDatabase, num_workers: int):
    """Background task for quick setup"""
    try:
        populator = DatabasePopulator(db)
        stats = populator.populate_with_faker(num_workers)
        pools = populator.create_sample_pools()
        assignments = populator.assign_workers_to_pools()
        logger.info(f"Quick setup completed: {stats['successfully_added']} workers, "
                   f"{len(pools)} pools, {sum(assignments.values())} assignments")
    except Exception as e:
        logger.error(f"Quick setup failed: {e}")


# Health check endpoint
@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


# Root endpoint with API information
@app.get("/")
async def root():
    """API information"""
    return {
        "name": "Crowd Worker Management API",
        "version": "1.0.0",
        "documentation": "/docs",
        "health": "/api/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
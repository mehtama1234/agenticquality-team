"""
Database Configuration and Connection Management
==============================================

Handles database connection, session management, and table creation.
Supports both SQLite (development) and PostgreSQL (production).
"""

import os
from sqlalchemy import create_engine, MetaData
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.ext.declarative import declarative_base
from typing import Generator
import logging

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./agenticquality.db")

# Create SQLAlchemy engine
if DATABASE_URL.startswith("sqlite"):
    # SQLite configuration
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},  # Required for SQLite
        echo=False  # Set to True for SQL debugging
    )
else:
    # PostgreSQL configuration
    engine = create_engine(
        DATABASE_URL,
        echo=False,  # Set to True for SQL debugging
        pool_pre_ping=True,  # Verify connections before use
        pool_recycle=300,  # Recreate connections every 5 minutes
    )

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base for models
Base = declarative_base()

def get_database_session() -> Generator[Session, None, None]:
    """
    Dependency function to get database session.
    Used with FastAPI's Depends() for automatic session management.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_tables():
    """
    Create all database tables.
    Should be called during application startup.
    """
    from .models import Base as ModelsBase
    ModelsBase.metadata.create_all(bind=engine)
    logging.info("Database tables created successfully")

def drop_tables():
    """
    Drop all database tables.
    Use with caution - this will delete all data!
    """
    from .models import Base as ModelsBase
    ModelsBase.metadata.drop_all(bind=engine)
    logging.info("Database tables dropped")

def reset_database():
    """
    Reset database by dropping and recreating all tables.
    Use with caution - this will delete all data!
    """
    drop_tables()
    create_tables()
    logging.info("Database reset completed")

def get_database_info():
    """
    Get information about the current database configuration.
    """
    return {
        "database_url": DATABASE_URL,
        "engine_name": engine.name,
        "driver": engine.driver,
        "is_sqlite": DATABASE_URL.startswith("sqlite"),
        "is_postgresql": DATABASE_URL.startswith("postgresql")
    }
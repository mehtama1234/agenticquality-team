#!/usr/bin/env python3
"""
Backend-MoE System Runner
========================
Simple script to run the Backend-MoE system.
"""

import asyncio
import sys
import logging
from pathlib import Path

# Add the backend-moe directory to the Python path
sys.path.insert(0, str(Path(__file__).parent))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def run_backend_moe():
    """Run the Backend-MoE system"""
    logger.info("🚀 Starting Backend-MoE System...")

    try:
        from main import MainWorkSystem

        # Create and initialize the application
        app = MainWorkSystem()
        await app.initialize()

        logger.info("✅ Backend-MoE System initialized successfully!")
        logger.info("🌐 Starting API server...")

        # Start the system (this will run the API server)
        await app.start()

    except KeyboardInterrupt:
        logger.info("👋 Received interrupt signal, shutting down...")
    except Exception as e:
        logger.error(f"❌ Failed to start Backend-MoE System: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(run_backend_moe())
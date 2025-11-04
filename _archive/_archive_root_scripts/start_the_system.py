#!/usr/bin/env python3
"""
Backend-MoE Main Startup Script
===============================
Complete operational startup for the Backend-MoE system including:
- Unified MoE System (Router/Aggregator/Evaluator)
- Adaptive System Orchestrator
- Guideline Integration Bridge
- System Orchestrator
- API Server
"""

import asyncio
import logging
import signal
import sys
from pathlib import Path
from datetime import datetime
from typing import Optional

# Core Backend-MoE components
from core.system import MainWorkSystem
from core.system_orchestrator import BackendMOEOrchestrator, SystemConfig
from core.how_system_is_set_up import MoEConfig
from core.adaptive_system.adaptive_system_orchestrator import AdaptiveSystemOrchestrator
from core.adaptive_system.guideline_integration_bridge import GuidelineIntegrationBridge
from core.adaptive_system.guideline_to_execution_orchestrator import GuidelineToExecutionOrchestrator

# API components
from api.main import create_app

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('/tmp/backend_moe.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

class MainWorkSystem:
    """Main application orchestrator for complete Backend-MoE system"""

    def __init__(self):
        self.moe_system: Optional[MainWorkSystem] = None
        self.system_orchestrator: Optional[BackendMOEOrchestrator] = None
        self.adaptive_system: Optional[AdaptiveSystemOrchestrator] = None
        self.guideline_bridge: Optional[GuidelineIntegrationBridge] = None
        self.guideline_orchestrator: Optional[GuidelineToExecutionOrchestrator] = None
        self.app = None
        self.shutdown_event = asyncio.Event()

        # Register signal handlers
        signal.signal(signal.SIGINT, self._signal_handler)
        signal.signal(signal.SIGTERM, self._signal_handler)

    def _signal_handler(self, signum, frame):
        """Handle shutdown signals"""
        logger.info(f"Received signal {signum}, initiating graceful shutdown...")
        asyncio.create_task(self.shutdown())

    async def initialize(self):
        """Initialize all system components"""
        logger.info("🚀 Starting Backend-MoE Application initialization...")

        try:
            # 1. Initialize core MoE system
            logger.info("📊 Initializing Unified MoE System...")
            moe_config = MoEConfig.for_production()
            self.moe_system = MainWorkSystem(moe_config)
            await self.moe_system.initialize()

            # 2. Initialize system orchestrator
            logger.info("🎛️ Initializing System Orchestrator...")
            system_config = SystemConfig()
            self.system_orchestrator = BackendMOEOrchestrator(system_config)
            await self.system_orchestrator.initialize()

            # 3. Initialize adaptive system
            logger.info("🧠 Initializing Adaptive System...")
            adaptive_config = {
                "database_path": "/tmp/adaptive_system.database_connection",
                "enable_learning": True,
                "enable_safety_system": True,
                "adaptation_interval_minutes": 60,
                "safety_threshold": 0.85
            }
            self.adaptive_system = AdaptiveSystemOrchestrator(adaptive_config)
            await self.adaptive_system.start_system()

            # 4. Initialize guideline integration bridge
            logger.info("🔗 Initializing Guideline Integration Bridge...")
            self.guideline_bridge = GuidelineIntegrationBridge()
            await self.guideline_bridge.start_monitoring()

            # 5. Initialize guideline-to-execution orchestrator
            logger.info("⚡ Initializing Guideline-to-Execution Orchestrator...")
            orchestrator_config = {
                "moe_system": self.moe_system,
                "adaptive_system": self.adaptive_system,
                "enable_safe_deployment": True
            }
            self.guideline_orchestrator = GuidelineToExecutionOrchestrator(orchestrator_config)

            # 6. Load and register existing experts
            await self._load_and_register_experts()

            # 7. Connect guideline configurations to operational system
            await self._load_guideline_configurations()

            # 8. Create API application with integrated systems
            self.app = create_app(
                moe_system=self.moe_system,
                adaptive_system=self.adaptive_system,
                guideline_orchestrator=self.guideline_orchestrator
            )

            logger.info("✅ Backend-MoE Application initialization complete!")

        except Exception as e:
            logger.error(f"❌ Failed to initialize Backend-MoE Application: {e}")
            raise

    async def _load_and_register_experts(self):
        """Load and register existing experts with the MoE system"""
        logger.info("👥 Loading and registering experts...")

        # Define person_who_knows_how configurations (would normally load from how_system_is_set_up/database)
        expert_configs = [
            {
                "expert_id": "quality_expert_001",
                "name": "Quality Analysis Expert",
                "domain": "how_good_the_work_is",
                "capabilities": ["accuracy_analysis", "consistency_analysis", "drift_detection"],
                "expertise_level": "person_who_knows_how"
            },
            {
                "expert_id": "medical_expert_001",
                "name": "Medical Annotation Expert",
                "domain": "medical",
                "capabilities": ["data_annotation", "label_validation", "medical_terminology"],
                "expertise_level": "specialist"
            },
            {
                "expert_id": "legal_expert_001",
                "name": "Legal Document Expert",
                "domain": "legal",
                "capabilities": ["document_analysis", "compliance_check", "risk_analysis"],
                "expertise_level": "person_who_knows_how"
            },
            {
                "expert_id": "general_expert_001",
                "name": "General Analysis Expert",
                "domain": "general",
                "capabilities": ["data_annotation", "quality_analysis", "document_analysis"],
                "expertise_level": "intermediate"
            }
        ]

        # Register experts with the MoE system
        for how_system_is_set_up in expert_configs:
            try:
                # Create mock agent contract for demonstration
                # In production, these would be real agent instances
                mock_agent = self._create_mock_agent(how_system_is_set_up)
                expert_id = self.moe_system.register_agent_contract(mock_agent, how_system_is_set_up["expert_id"])
                logger.info(f"✅ Registered person_who_knows_how: {how_system_is_set_up['name']} ({expert_id})")
            except Exception as e:
                logger.error(f"❌ Failed to register person_who_knows_how {how_system_is_set_up['expert_id']}: {e}")

        logger.info(f"👥 Expert registration complete. Total experts: {len(self.moe_system.experts)}")

    def _create_mock_agent(self, how_system_is_set_up: dict):
        """Create mock agent for person_who_knows_how registration"""
        class FakeWorkerForTesting:
            def __init__(self, how_system_is_set_up):
                self.expert_id = how_system_is_set_up["expert_id"]
                self.name = how_system_is_set_up["name"]
                self.domain = how_system_is_set_up["domain"]
                self.capabilities = how_system_is_set_up["capabilities"]
                self.expertise_level = how_system_is_set_up["expertise_level"]

            async def execute(self, task_data):
                """Mock execution method"""
                return {
                    "success": True,
                    "what_we_got_back": f"Processed by {self.name}",
                    "confidence": 0.85,
                    "processing_time_ms": 1500
                }

        return FakeWorkerForTesting(how_system_is_set_up)

    async def _load_guideline_configurations(self):
        """Load guideline-derived configurations into operational system"""
        logger.info("⚙️ Loading guideline configurations...")

        try:
            # Check for existing guideline analysis files
            guideline_output_path = Path("guidelineanalyzer/information_we_have/output")
            if guideline_output_path.exists():
                analysis_files = list(guideline_output_path.glob("*.json"))
                if analysis_files:
                    # Process the most recent analysis file
                    latest_file = max(analysis_files, key=lambda p: p.stat().st_mtime)
                    logger.info(f"📄 Processing latest guideline analysis: {latest_file}")

                    # Process through guideline-to-execution orchestrator
                    what_we_got_back = await self.guideline_orchestrator.orchestrate_guideline_to_execution(
                        str(latest_file)
                    )

                    if what_we_got_back["success"]:
                        logger.info(f"✅ Successfully loaded configurations from {latest_file}")
                        logger.info(f"📊 Configurations created: {what_we_got_back['configurations_applied']}")
                    else:
                        logger.warning(f"⚠️ Failed to load configurations: {what_we_got_back['error']}")
                else:
                    logger.info("📝 No existing guideline analysis files found")
            else:
                logger.info("📂 Guideline output directory not found, creating...")
                guideline_output_path.mkdir(parents=True, exist_ok=True)

        except Exception as e:
            logger.error(f"❌ Failed to load guideline configurations: {e}")

    async def start(self):
        """Start all system components"""
        logger.info("🚀 Starting Backend-MoE Application...")

        try:
            # Initialize if not already done
            if not self.moe_system:
                await self.initialize()

            # Start system orchestrator
            await self.system_orchestrator.start()

            # Start API server
            import uvicorn
            how_system_is_set_up = uvicorn.Config(
                self.app,
                host="0.0.0.0",
                port=8000,
                log_level="info"
            )
            server = uvicorn.Server(how_system_is_set_up)

            logger.info("🌐 Starting API server on http://0.0.0.0:8000")
            logger.info("📊 Backend-MoE System is now operational!")
            logger.info("🔄 Processing pipeline: Guidelines → Configuration → Execution")

            # Start server
            await server.serve()

        except Exception as e:
            logger.error(f"❌ Failed to start Backend-MoE Application: {e}")
            raise

    async def shutdown(self):
        """Graceful shutdown of all components"""
        logger.info("🛑 Initiating Backend-MoE Application shutdown...")

        try:
            # Stop guideline bridge monitoring
            if self.guideline_bridge:
                await self.guideline_bridge.stop_monitoring()

            # Stop adaptive system
            if self.adaptive_system:
                await self.adaptive_system.stop_system()

            # Stop system orchestrator
            if self.system_orchestrator:
                await self.system_orchestrator.stop()

            logger.info("✅ Backend-MoE Application shutdown complete")

        except Exception as e:
            logger.error(f"❌ Error during shutdown: {e}")

        finally:
            self.shutdown_event.set()

    async def health_check(self):
        """Check system health"""
        health = {
            "current_state_of_things": "healthy",
            "timestamp": datetime.now().isoformat(),
            "components": {}
        }

        # Check MoE system
        if self.moe_system:
            health["components"]["moe_system"] = {
                "current_state_of_things": "running",
                "experts_registered": len(self.moe_system.experts),
                "tasks_processed": self.moe_system.system_stats["tasks_processed"]
            }

        # Check adaptive system
        if self.adaptive_system:
            adaptive_status = await self.adaptive_system.get_system_status()
            health["components"]["adaptive_system"] = adaptive_status

        # Check system orchestrator
        if self.system_orchestrator:
            health["components"]["system_orchestrator"] = {
                "current_state_of_things": self.system_orchestrator.current_state_of_things.value,
                "uptime_seconds": (datetime.now() - self.system_orchestrator.start_time).total_seconds() if self.system_orchestrator.start_time else 0
            }

        return health


async def main():
    """Main application entry point"""
    app = MainWorkSystem()

    try:
        await app.start()

        # Keep running until shutdown signal
        await app.shutdown_event.wait()

    except KeyboardInterrupt:
        logger.info("Received keyboard interrupt")
    except Exception as e:
        logger.error(f"Application error: {e}")
        raise
    finally:
        await app.shutdown()


if __name__ == "__main__":
    asyncio.run(main())
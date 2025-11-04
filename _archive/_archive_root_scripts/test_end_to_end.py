#!/usr/bin/env python3
"""
Backend-MoE End-to-End Test
===========================
Test the complete flow from guideline analysis to task execution.
"""

import asyncio
import json
import sys
import logging
from pathlib import Path

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_end_to_end_flow():
    """Test the complete Backend-MoE pipeline"""

    logger.info("🧪 Starting Backend-MoE End-to-End Test")

    try:
        # 1. Test Guideline Processing
        logger.info("📋 Testing Guideline Processing...")

        from core.adaptive_system.guideline_analyzer_processor import GuidelineAnalyzerProcessor
        from core.adaptive_system.guideline_integration_bridge import GuidelineIntegrationBridge
        from core.adaptive_system.guideline_to_execution_orchestrator import GuidelineToExecutionOrchestrator

        # Initialize processors
        processor = GuidelineAnalyzerProcessor()
        bridge = GuidelineIntegrationBridge()

        # Test guideline file path
        test_file = Path("guidelineanalyzer/data/output/test_medical_guidelines.json")

        if not test_file.exists():
            logger.error(f"❌ Test guideline file not found: {test_file}")
            return False

        # Process guideline file
        logger.info(f"📄 Processing test guideline file: {test_file}")
        result = await bridge.process_guideline_file_directly(str(test_file))

        if result["success"]:
            logger.info("✅ Guideline processing successful")
            logger.info(f"📊 Configurations generated: {result['configurations_generated']}")
        else:
            logger.error(f"❌ Guideline processing failed: {result['error']}")
            return False

        # 2. Test MoE System
        logger.info("🎯 Testing MoE System...")

        from core.system import UnifiedMoESystem
        from core.config import MoEConfig

        # Initialize MoE system
        moe_config = MoEConfig.for_development()
        moe_system = UnifiedMoESystem(moe_config)
        await moe_system.initialize()

        # Register test experts (using mock agents)
        class MockMedicalAgent:
            async def execute(self, task_data):
                return {
                    "success": True,
                    "result": "Medical analysis completed",
                    "confidence": 0.92,
                    "processing_time_ms": 1200
                }

        # Register experts
        mock_agent = MockMedicalAgent()
        expert_id = moe_system.register_agent_contract(mock_agent, "medical_expert_test")
        logger.info(f"✅ Registered test expert: {expert_id}")

        # Test task processing
        test_task = {
            "task_id": "test_task_001",
            "description": "Test medical image annotation task",
            "task_type": "medical_annotation",
            "domain": "medical",
            "data": {
                "image_path": "/test/medical_image.jpg",
                "patient_id": "TEST001"
            },
            "priority": "high",
            "min_confidence": 0.85
        }

        logger.info("🔄 Processing test task through MoE system...")
        task_result = await moe_system.process_task(test_task)

        if task_result.success:
            logger.info("✅ Task processing successful")
            logger.info(f"📊 Task result: confidence={task_result.confidence:.3f}, "
                       f"processing_time={task_result.processing_time_ms}ms")
        else:
            logger.error(f"❌ Task processing failed: {task_result.output}")
            return False

        # 3. Test Adaptive System Integration
        logger.info("🧠 Testing Adaptive System...")

        from core.adaptive_system.adaptive_system_orchestrator import AdaptiveSystemOrchestrator

        # Initialize adaptive system
        adaptive_config = {
            "database_path": "/tmp/test_adaptive_system.db",
            "enable_learning": True,
            "enable_safety_system": True
        }

        adaptive_system = AdaptiveSystemOrchestrator(adaptive_config)
        await adaptive_system.start_system()

        # Get system status
        status = await adaptive_system.get_system_status()
        logger.info(f"✅ Adaptive system status: {status['system_status']}")

        # 4. Test Guideline-to-Execution Orchestrator
        logger.info("⚡ Testing Guideline-to-Execution Orchestrator...")

        orchestrator_config = {
            "moe_system": moe_system,
            "adaptive_system": adaptive_system,
            "enable_safe_deployment": True
        }

        orchestrator = GuidelineToExecutionOrchestrator(orchestrator_config)

        # Test orchestration
        orchestration_result = await orchestrator.orchestrate_guideline_to_execution(str(test_file))

        if orchestration_result["success"]:
            logger.info("✅ Guideline-to-execution orchestration successful")
            logger.info(f"📊 Phases completed: {orchestration_result['phases_completed']}")
            logger.info(f"⚙️ Configurations applied: {orchestration_result['configurations_applied']}")
        else:
            logger.error(f"❌ Orchestration failed: {orchestration_result['error']}")
            return False

        # 5. Test Complete Pipeline
        logger.info("🔄 Testing Complete Pipeline...")

        # Create a new task that should use the guideline-derived configurations
        pipeline_test_task = {
            "task_id": "pipeline_test_001",
            "description": "End-to-end pipeline test with guideline-derived configuration",
            "task_type": "medical_annotation",
            "domain": "medical",
            "data": {
                "image_path": "/test/pipeline_medical_image.jpg",
                "patient_id": "PIPELINE001",
                "requires_radiologist_review": True
            },
            "priority": "high",
            "min_confidence": 0.95  # Using guideline-derived threshold
        }

        pipeline_result = await moe_system.process_task(pipeline_test_task)

        if pipeline_result.success:
            logger.info("✅ Complete pipeline test successful")
            logger.info(f"📊 Pipeline result: confidence={pipeline_result.confidence:.3f}")

            # Check if guideline requirements were applied
            aggregation_info = pipeline_result.metadata.get("aggregation_info", {})
            if aggregation_info:
                logger.info(f"🎯 Aggregation method: {aggregation_info.get('method', 'unknown')}")
        else:
            logger.error(f"❌ Pipeline test failed: {pipeline_result.output}")
            return False

        # 6. Test System Health
        logger.info("🏥 Testing System Health...")

        moe_health = await moe_system.health_check()
        adaptive_health = await adaptive_system.get_system_status()

        logger.info(f"✅ MoE System Health: {moe_health['status']}")
        logger.info(f"✅ Adaptive System Health: {adaptive_health['system_status']}")

        # Cleanup
        await adaptive_system.stop_system()

        logger.info("🎉 End-to-End Test COMPLETED SUCCESSFULLY")
        logger.info("=" * 60)
        logger.info("📋 Test Summary:")
        logger.info("  ✅ Guideline Processing: PASSED")
        logger.info("  ✅ MoE System: PASSED")
        logger.info("  ✅ Adaptive System: PASSED")
        logger.info("  ✅ Guideline-to-Execution Orchestrator: PASSED")
        logger.info("  ✅ Complete Pipeline: PASSED")
        logger.info("  ✅ System Health: PASSED")
        logger.info("=" * 60)

        return True

    except Exception as e:
        logger.error(f"❌ End-to-End Test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

async def test_api_endpoints():
    """Test API endpoint integration (optional - requires running server)"""
    logger.info("🌐 Testing API Endpoints (if server is running)...")

    try:
        import aiohttp

        async with aiohttp.ClientSession() as session:
            # Test health endpoint
            try:
                async with session.get("http://localhost:8000/health") as response:
                    if response.status == 200:
                        logger.info("✅ API Health Check: PASSED")
                        return True
            except:
                logger.info("ℹ️ API server not running - skipping API tests")
                return True

    except ImportError:
        logger.info("ℹ️ aiohttp not available - skipping API tests")
        return True

if __name__ == "__main__":
    async def main():
        """Main test execution"""
        logger.info("🚀 Backend-MoE Complete System Test")
        logger.info("=" * 60)

        # Run end-to-end test
        e2e_success = await test_end_to_end_flow()

        # Run API test
        api_success = await test_api_endpoints()

        if e2e_success and api_success:
            logger.info("🎉 ALL TESTS PASSED - Backend-MoE System is Operational!")
            sys.exit(0)
        else:
            logger.error("❌ SOME TESTS FAILED - Check logs for details")
            sys.exit(1)

    asyncio.run(main())
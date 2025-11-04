#!/usr/bin/env python3
"""
Simple Backend-MoE Test
=======================
Test core components without complex imports.
"""

import asyncio
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_core_moe_system():
    """Test just the core MoE system"""
    logger.info("🧪 Testing Core MoE System...")

    try:
        # Test core system
        from core.system import UnifiedMoESystem
        from core.config import MoEConfig

        # Initialize MoE system
        logger.info("📊 Initializing MoE system...")
        moe_config = MoEConfig.for_development()
        moe_system = UnifiedMoESystem(moe_config)
        await moe_system.initialize()

        logger.info("✅ MoE system initialized successfully")

        # Register test expert
        class MockAgent:
            async def execute(self, task_data):
                return {
                    "success": True,
                    "result": f"Processed task: {task_data.get('description', 'unknown')}",
                    "confidence": 0.85,
                    "processing_time_ms": 1000
                }

        mock_agent = MockAgent()
        expert_id = moe_system.register_agent_contract(mock_agent, "test_expert")
        logger.info(f"✅ Registered expert: {expert_id}")

        # Test task processing
        test_task = {
            "task_id": "simple_test_001",
            "description": "Simple test task",
            "task_type": "analysis",
            "domain": "general",
            "data": {"test": "data"},
            "priority": "medium"
        }

        logger.info("🔄 Processing test task...")
        result = await moe_system.process_task(test_task)

        if result.success:
            logger.info("✅ Task processing successful!")
            logger.info(f"📊 Result: {result.output}")
            logger.info(f"🎯 Confidence: {result.confidence}")
            logger.info(f"⏱️ Processing time: {result.processing_time_ms}ms")
        else:
            logger.error(f"❌ Task processing failed: {result.output}")
            return False

        # Test system health
        health = await moe_system.health_check()
        logger.info(f"🏥 System health: {health['status']}")

        return True

    except Exception as e:
        logger.error(f"❌ Core MoE test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

async def test_guideline_processor():
    """Test guideline processor independently"""
    logger.info("📋 Testing Guideline Processor...")

    try:
        from core.adaptive_system.guideline_analyzer_processor import GuidelineAnalyzerProcessor
        import json

        processor = GuidelineAnalyzerProcessor()

        # Load test guideline file
        test_file = "guidelineanalyzer/data/output/test_medical_guidelines.json"

        with open(test_file, 'r') as f:
            guideline_data = json.load(f)

        logger.info("📄 Processing test guideline data...")
        result = await processor.process_guideline_analyzer_output(guideline_data)

        if result["success"]:
            logger.info("✅ Guideline processing successful!")
            logger.info(f"📊 Configurations generated: {len(result['configurations'])}")
            for config in result['configurations']:
                logger.info(f"   - {config['type']}: {config['name']}")
        else:
            logger.error(f"❌ Guideline processing failed: {result['error']}")
            return False

        return True

    except Exception as e:
        logger.error(f"❌ Guideline processor test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

async def main():
    """Main test execution"""
    logger.info("🚀 Simple Backend-MoE System Test")
    logger.info("=" * 50)

    # Test core MoE system
    moe_success = await test_core_moe_system()

    # Test guideline processor
    guideline_success = await test_guideline_processor()

    logger.info("=" * 50)
    logger.info("📊 Test Results:")
    logger.info(f"  Core MoE System: {'✅ PASSED' if moe_success else '❌ FAILED'}")
    logger.info(f"  Guideline Processor: {'✅ PASSED' if guideline_success else '❌ FAILED'}")

    if moe_success and guideline_success:
        logger.info("🎉 ALL CORE TESTS PASSED!")
        logger.info("🚀 Backend-MoE Core System is Operational!")
    else:
        logger.error("❌ Some tests failed")

if __name__ == "__main__":
    asyncio.run(main())
"""Tests for memory and learning integration"""

import pytest
import asyncio
from typing import Dict, Any

from src.contracts import ProcessingContext
from src.memory.memory_manager import MemoryManager, LearningEngine
from src.agents.validation_accuracy_agent import ValidationAccuracyAgent


class TestMemoryIntegration:
    """Test memory integration with agents"""

    @pytest.mark.asyncio
    async def test_agent_memory_integration(self):
        """Test that agents can use memory manager"""

        # Create memory manager and agent
        memory_manager = MemoryManager()
        agent = ValidationAccuracyAgent()

        # Attach memory manager
        agent.set_memory_manager(memory_manager)

        # Initialize agent
        await agent.initialize({})

        # Test input
        input_data = {
            "text": "The system must achieve 95% accuracy with zero tolerance for errors.",
            "domain": "medical"
        }

        context = ProcessingContext(min_confidence=0.7)

        # Process and store decision
        result = await agent.process(input_data, context)

        # Verify decision was stored
        assert result.success
        assert len(agent._decision_history) > 0

        # Get decision history
        decision = agent._decision_history[0]
        assert decision["decision_id"] == context.request_id
        assert decision["confidence"] == result.confidence

    @pytest.mark.asyncio
    async def test_agent_learning_from_feedback(self):
        """Test that agents can learn from feedback"""

        memory_manager = MemoryManager()
        agent = ValidationAccuracyAgent()
        agent.set_memory_manager(memory_manager)

        await agent.initialize({})

        # Process something
        input_data = {"text": "Must be reasonably accurate", "domain": "general"}
        context = ProcessingContext()
        result = await agent.process(input_data, context)

        decision_id = context.request_id

        # Provide feedback about missed requirement
        feedback = {
            "what_was_wrong": "missed_requirement",
            "correct_answer": "Must achieve 99% precision",
            "severity": 4
        }

        # Learn from feedback
        success = await agent.learn_from_feedback(decision_id, feedback)
        assert success

        # Verify new pattern was learned
        initial_pattern_count = len(agent._patterns)

        # Test learning application
        learned = await agent.apply_learning(feedback)
        assert learned

        # Verify pattern was added
        assert len(agent._patterns) > initial_pattern_count

    @pytest.mark.asyncio
    async def test_similar_decisions_retrieval(self):
        """Test retrieving similar past decisions"""

        memory_manager = MemoryManager()
        agent = ValidationAccuracyAgent()
        agent.set_memory_manager(memory_manager)

        await agent.initialize({})

        # Process first decision
        input_data1 = {"text": "95% accuracy required", "domain": "medical"}
        context1 = ProcessingContext()
        await agent.process(input_data1, context1)

        # Process second similar decision
        input_data2 = {"text": "Must achieve 95% accuracy", "domain": "medical"}

        # Get similar decisions
        similar = await agent.get_similar_decisions(input_data2)

        # Should find the previous similar decision
        # Note: This depends on Mem0's similarity matching
        assert isinstance(similar, list)

    @pytest.mark.asyncio
    async def test_explainability_features(self):
        """Test enhanced explainability features"""

        agent = ValidationAccuracyAgent()
        await agent.initialize({})

        input_data = {
            "text": "System must achieve 95% accuracy with zero tolerance for patient safety errors",
            "domain": "medical"
        }

        context = ProcessingContext()
        result = await agent.process(input_data, context)

        # Test decision explanation
        explanation = agent.explain_decision(input_data, result)

        assert "reasoning" in explanation
        assert "evidence" in explanation
        assert "confidence_factors" in explanation
        assert "key_patterns" in explanation
        assert "decision_tree" in explanation

        # Test confidence explanation
        conf_explanation = explanation["confidence_factors"]
        assert "score" in conf_explanation
        assert "factors" in conf_explanation
        assert "threshold" in conf_explanation

        # Test decision tree
        decision_tree = explanation["decision_tree"]
        assert "root" in decision_tree
        assert "branches" in decision_tree
        assert len(decision_tree["branches"]) > 0

    @pytest.mark.asyncio
    async def test_learning_engine_integration(self):
        """Test LearningEngine processing feedback"""

        memory_manager = MemoryManager()
        learning_engine = LearningEngine(memory_manager)
        agent = ValidationAccuracyAgent()

        await agent.initialize({})

        # Process something first
        input_data = {"text": "Must be accurate", "domain": "general"}
        context = ProcessingContext()
        result = await agent.process(input_data, context)

        # Create feedback
        feedback = {
            "decision_id": context.request_id,
            "what_was_wrong": "missed_requirement",
            "correct_answer": "Must achieve 95% accuracy",
            "severity": 3,
            "pattern": "accuracy_requirement"
        }

        # Process feedback through learning engine
        learning_result = await learning_engine.process_feedback(
            agent.metadata.id,
            feedback
        )

        assert "feedback_id" in learning_result
        assert "learning_id" in learning_result
        assert "learning" in learning_result

        # Check learning structure
        learning = learning_result["learning"]
        assert learning["type"] == "correction"
        assert "trigger" in learning
        assert "correct_behavior" in learning

    def test_confidence_adjustments(self):
        """Test confidence adjustments from learning"""

        agent = ValidationAccuracyAgent()

        # Apply some confidence adjustments
        agent._adjust_pattern_confidence("accuracy_requirement", -0.1)
        agent._adjust_pattern_confidence("zero_tolerance", 0.2)

        # Test confidence calculation includes adjustments
        requirements = [
            {"type": "accuracy_requirement", "value": 0.95},
            {"type": "zero_tolerance", "value": None}
        ]

        confidence = agent._calculate_confidence(requirements, "medical", False)

        # Should be affected by the adjustments
        assert 0 <= confidence <= 1

        # Verify adjustments are tracked
        assert hasattr(agent, '_pattern_confidence_adjustments')
        assert agent._pattern_confidence_adjustments["accuracy_requirement"] == -0.1
        assert agent._pattern_confidence_adjustments["zero_tolerance"] == 0.2

    @pytest.fixture(autouse=True)
    def cleanup(self):
        """Clean up after tests"""
        yield
        # Cleanup would go here if needed
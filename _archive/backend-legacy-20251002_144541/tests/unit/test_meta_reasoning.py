"""Tests for meta-reasoning capabilities"""

import pytest
import asyncio
from typing import Dict, Any

from src.contracts import ProcessingContext, ProcessingResult
from src.agents.validation_accuracy_agent import ValidationAccuracyAgent
from src.reasoning.meta_reasoning import (
    MetaReasoningEngine,
    ReasoningTracker,
    ReasoningStrategy,
    ConfidenceSource
)


class TestMetaReasoning:
    """Test meta-reasoning system"""

    def test_meta_reasoning_engine_creation(self):
        """Test creating meta-reasoning engine"""
        engine = MetaReasoningEngine()
        assert engine is not None
        assert engine.reasoning_history == []
        assert engine.strategy_performance == {}

    @pytest.mark.asyncio
    async def test_agent_with_meta_reasoning(self):
        """Test agent using meta-reasoning"""

        # Create agent and meta-reasoning engine
        agent = ValidationAccuracyAgent()
        meta_engine = MetaReasoningEngine()

        # Attach meta-reasoning engine
        agent.set_meta_reasoning_engine(meta_engine)

        await agent.initialize({})

        # Test input
        input_data = {
            "text": "The system must achieve 95% accuracy with zero tolerance for errors.",
            "domain": "medical"
        }

        context = ProcessingContext()
        result = await agent.process(input_data, context)

        # Perform meta-reasoning analysis
        meta_analysis = agent.analyze_own_reasoning(input_data, result)

        # Verify meta-analysis structure
        assert "overall_confidence" in meta_analysis
        assert "confidence_sources" in meta_analysis
        assert "reasoning_quality_score" in meta_analysis
        assert "improvement_suggestions" in meta_analysis
        assert "risk_factors" in meta_analysis
        assert "explanation" in meta_analysis

        # Check values are reasonable
        assert 0 <= meta_analysis["overall_confidence"] <= 1
        assert 0 <= meta_analysis["reasoning_quality_score"] <= 1
        assert isinstance(meta_analysis["improvement_suggestions"], list)
        assert isinstance(meta_analysis["risk_factors"], list)

    def test_reasoning_tracker(self):
        """Test reasoning step tracking"""

        tracker = ReasoningTracker()

        # Start tracking a step
        tracker.start_step(
            step_id="validation_1",
            strategy=ReasoningStrategy.PATTERN_MATCHING,
            input_data={"text": "Test input"}
        )

        # End the step
        tracker.end_step(
            output={"patterns": ["accuracy"]},
            confidence=0.8,
            reasoning="Found accuracy pattern",
            evidence=["95% accuracy mentioned"],
            alternatives=[{"pattern": "precision", "confidence": 0.3}]
        )

        # Check step was recorded
        steps = tracker.get_steps()
        assert len(steps) == 1

        step = steps[0]
        assert step.step_id == "validation_1"
        assert step.strategy == ReasoningStrategy.PATTERN_MATCHING
        assert step.confidence == 0.8
        assert step.reasoning == "Found accuracy pattern"
        assert len(step.evidence) == 1
        assert len(step.alternatives_considered) == 1
        assert step.time_taken_ms >= 0

    @pytest.mark.asyncio
    async def test_reasoning_with_tracking(self):
        """Test agent reasoning with step tracking"""

        agent = ValidationAccuracyAgent()
        meta_engine = MetaReasoningEngine()
        agent.set_meta_reasoning_engine(meta_engine)

        await agent.initialize({})

        # Start reasoning tracker
        tracker = agent.start_reasoning_tracker()

        # Simulate tracking during processing
        tracker.start_step(
            "pattern_detection",
            ReasoningStrategy.PATTERN_MATCHING,
            {"text": "95% accuracy required"}
        )

        tracker.end_step(
            output={"patterns_found": 2},
            confidence=0.9,
            reasoning="Strong pattern matches found",
            evidence=["95% mentioned", "accuracy keyword found"]
        )

        # Process normally
        input_data = {"text": "95% accuracy required", "domain": "medical"}
        context = ProcessingContext()
        result = await agent.process(input_data, context)

        # Analyze with tracked steps
        meta_analysis = agent.analyze_own_reasoning(input_data, result)

        # Should include strategy effectiveness
        assert "strategy_effectiveness" in meta_analysis
        strategy_eff = meta_analysis["strategy_effectiveness"]
        assert "pattern_matching" in strategy_eff

    def test_second_opinion_logic(self):
        """Test second opinion decision logic"""

        agent = ValidationAccuracyAgent()
        meta_engine = MetaReasoningEngine()
        agent.set_meta_reasoning_engine(meta_engine)

        # Test low confidence scenario
        low_conf_result = ProcessingResult(
            success=True,
            output={},
            confidence=0.5,
            processing_time_ms=100,
            agent_id="test",
            agent_version="1.0"
        )

        should_request, reason = agent.should_request_second_opinion(low_conf_result)
        assert should_request
        assert "Low confidence" in reason

        # Test high confidence scenario
        high_conf_result = ProcessingResult(
            success=True,
            output={},
            confidence=0.9,
            processing_time_ms=100,
            evidence=["strong evidence 1", "strong evidence 2"],
            agent_id="test",
            agent_version="1.0"
        )

        should_request, reason = agent.should_request_second_opinion(high_conf_result)
        assert not should_request

        # Test with meta-analysis
        meta_analysis = {
            "risk_factors": ["risk1", "risk2", "risk3"],
            "reasoning_quality_score": 0.3
        }

        should_request, reason = agent.should_request_second_opinion(
            high_conf_result, meta_analysis
        )
        assert should_request
        assert "risk factors" in reason.lower()

    def test_confidence_calibration(self):
        """Test confidence calibration"""

        agent = ValidationAccuracyAgent()

        # Test basic calibration (no meta-analysis)
        calibrated = agent.calibrate_confidence(0.8)
        assert calibrated == 0.8

        # Test with high quality reasoning
        meta_analysis = {
            "reasoning_quality_score": 0.95,
            "risk_factors": [],
            "confidence_sources": {
                "pattern_strength": 0.8,
                "domain_knowledge": 0.7,
                "historical_accuracy": 0.9,
                "evidence_support": 0.8
            }
        }

        calibrated = agent.calibrate_confidence(0.8, meta_analysis)
        assert calibrated > 0.8  # Should be boosted

        # Test with poor quality reasoning
        poor_meta = {
            "reasoning_quality_score": 0.3,
            "risk_factors": ["risk1", "risk2", "risk3"]
        }

        calibrated = agent.calibrate_confidence(0.8, poor_meta)
        assert calibrated < 0.8  # Should be reduced

    def test_reasoning_summary(self):
        """Test reasoning capability summary"""

        agent = ValidationAccuracyAgent()

        # Without meta-reasoning
        summary = agent.get_reasoning_summary()
        assert summary["supports_meta_reasoning"] is False
        assert summary["tracks_reasoning_steps"] is False
        assert "reasoning_strategies" in summary
        assert "confidence_calibration" in summary

        # With meta-reasoning
        meta_engine = MetaReasoningEngine()
        agent.set_meta_reasoning_engine(meta_engine)

        summary = agent.get_reasoning_summary()
        assert summary["supports_meta_reasoning"] is True

        # With reasoning tracker
        tracker = agent.start_reasoning_tracker()
        summary = agent.get_reasoning_summary()
        assert summary["tracks_reasoning_steps"] is True

    def test_confidence_source_analysis(self):
        """Test confidence source analysis"""

        engine = MetaReasoningEngine()

        # Create test result
        result = ProcessingResult(
            success=True,
            output={},
            confidence=0.8,
            processing_time_ms=100,
            evidence=["evidence1", "evidence2", "evidence3"],
            assumptions=["assumption1", "assumption2"],
            agent_id="test",
            agent_version="1.0"
        )

        # Analyze confidence sources
        sources = engine._analyze_confidence_sources(result)

        assert ConfidenceSource.PATTERN_STRENGTH in sources
        assert ConfidenceSource.HISTORICAL_ACCURACY in sources
        assert ConfidenceSource.DOMAIN_KNOWLEDGE in sources
        assert ConfidenceSource.HUMAN_VALIDATION in sources

        # All sources should be between 0 and 1
        for source, score in sources.items():
            assert 0 <= score <= 1

    def test_reasoning_quality_assessment(self):
        """Test reasoning quality assessment"""

        engine = MetaReasoningEngine()

        # High quality result
        high_quality = ProcessingResult(
            success=True,
            output={},
            confidence=0.9,
            processing_time_ms=500,
            reasoning="Detailed reasoning with multiple considerations and analysis",
            evidence=["evidence1", "evidence2", "evidence3", "evidence4"],
            assumptions=["assumption1", "assumption2"],
            alternatives_considered=[{"alt1": "consideration1"}],
            agent_id="test",
            agent_version="1.0"
        )

        quality_score = engine._assess_reasoning_quality(high_quality)
        assert quality_score > 0.7

        # Low quality result
        low_quality = ProcessingResult(
            success=True,
            output={},
            confidence=0.9,
            processing_time_ms=15000,  # Very slow
            reasoning="Short",
            evidence=[],
            assumptions=[],
            alternatives_considered=[],
            agent_id="test",
            agent_version="1.0"
        )

        quality_score = engine._assess_reasoning_quality(low_quality)
        assert quality_score < 0.5

    def test_strategy_effectiveness_evaluation(self):
        """Test strategy effectiveness evaluation"""

        engine = MetaReasoningEngine()

        # Create mock reasoning steps
        from src.reasoning.meta_reasoning import ReasoningStep

        steps = [
            ReasoningStep(
                step_id="step1",
                strategy=ReasoningStrategy.PATTERN_MATCHING,
                input_data={},
                output={},
                confidence=0.9,
                reasoning="Good pattern match",
                evidence=[],
                alternatives_considered=[],
                time_taken_ms=100
            ),
            ReasoningStep(
                step_id="step2",
                strategy=ReasoningStrategy.RULE_BASED,
                input_data={},
                output={},
                confidence=0.6,
                reasoning="Some rule application",
                evidence=[],
                alternatives_considered=[],
                time_taken_ms=5000  # Slow
            )
        ]

        effectiveness = engine._evaluate_strategies(steps)

        assert ReasoningStrategy.PATTERN_MATCHING in effectiveness
        assert ReasoningStrategy.RULE_BASED in effectiveness

        # Pattern matching should score higher (higher confidence, faster)
        assert effectiveness[ReasoningStrategy.PATTERN_MATCHING] > effectiveness[ReasoningStrategy.RULE_BASED]
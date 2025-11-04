"""Memory Manager - Integrates Mem0 for agent memory and learning"""

from typing import Dict, Any, List, Optional
from datetime import datetime
from mem0 import Memory
import json
import asyncio

from ..contracts.base_contract import ProcessingResult


class MockMemory:
    """Mock memory implementation for testing"""

    def __init__(self):
        self._memories = {}
        self._counter = 0

    def add(self, messages: str, user_id: str, **kwargs):
        """Mock add method"""
        self._counter += 1
        memory_id = f"mock_memory_{self._counter}"
        self._memories[memory_id] = {
            "id": memory_id,
            "memory": messages,
            "user_id": user_id,
            "metadata": kwargs
        }
        return memory_id

    def search(self, query: str, user_id: str, limit: int = 10, **kwargs):
        """Mock search method"""
        results = []
        for memory_id, memory_data in self._memories.items():
            if memory_data["user_id"] == user_id:
                results.append({
                    "id": memory_id,
                    "memory": memory_data["memory"],
                    "score": 0.8  # Mock similarity score
                })
        return results[:limit]


class MemoryManager:
    """
    Manages agent memory using Mem0 for persistence and retrieval.
    Enables learning from feedback and cross-agent intelligence.
    """

    def __init__(self, config: Dict[str, Any] = None):
        """Initialize memory manager with Mem0"""
        self.config = config or {}

        # Initialize Mem0 with basic config for testing
        try:
            # Try to use provided config or default memory-only setup
            mem0_config = self.config.get("mem0_config", {
                "vector_store": {
                    "provider": "memory"
                },
                "llm": {
                    "provider": "none"
                },
                "embedder": {
                    "provider": "memory",
                    "config": {
                        "embedding_dims": 768
                    }
                }
            })
            self.memory = Memory(config=mem0_config)
        except Exception as e:
            # Fallback to mock implementation for testing
            print(f"Warning: Using mock memory implementation: {e}")
            self.memory = MockMemory()

        # Memory categories
        self.MEMORY_TYPES = {
            "decision": "agent_decisions",
            "feedback": "human_feedback",
            "learning": "learned_patterns",
            "error": "error_corrections",
            "success": "successful_patterns"
        }

    async def store_decision(
        self,
        agent_id: str,
        decision_id: str,
        input_data: Dict,
        result: ProcessingResult,
        context: Dict = None
    ) -> str:
        """Store an agent's decision for future reference"""

        memory_data = {
            "type": "decision",
            "agent_id": agent_id,
            "decision_id": decision_id,
            "timestamp": datetime.now().isoformat(),
            "input": input_data,
            "output": result.output,
            "confidence": result.confidence,
            "reasoning": result.reasoning,
            "evidence": result.evidence,
            "context": context or {}
        }

        # Store in Mem0 with agent-specific user_id
        memory_id = self.memory.add(
            messages=json.dumps(memory_data),
            user_id=f"agent_{agent_id}"
        )

        return memory_id

    async def store_feedback(
        self,
        agent_id: str,
        decision_id: str,
        feedback: Dict[str, Any]
    ) -> str:
        """Store human feedback for learning"""

        memory_data = {
            "type": "feedback",
            "agent_id": agent_id,
            "decision_id": decision_id,
            "timestamp": datetime.now().isoformat(),
            "what_was_wrong": feedback.get("what_was_wrong"),
            "correct_answer": feedback.get("correct_answer"),
            "why_wrong": feedback.get("why_wrong"),
            "severity": feedback.get("severity", 3),
            "pattern": feedback.get("pattern"),
            "rule": feedback.get("rule")
        }

        # Store feedback
        memory_id = self.memory.add(
            messages=json.dumps(memory_data),
            user_id=f"agent_{agent_id}_feedback"
        )

        # Also store as learning for quick retrieval
        await self.store_learning(agent_id, memory_data)

        return memory_id

    async def store_learning(
        self,
        agent_id: str,
        learning: Dict[str, Any]
    ) -> str:
        """Store a learned pattern or correction"""

        memory_data = {
            "type": "learning",
            "agent_id": agent_id,
            "timestamp": datetime.now().isoformat(),
            "learning": learning,
            "applied": False,
            "impact": None
        }

        memory_id = self.memory.add(
            messages=json.dumps(memory_data),
            user_id=f"agent_{agent_id}_learning"
        )

        return memory_id

    async def retrieve_agent_memories(
        self,
        agent_id: str,
        memory_type: str = None,
        limit: int = 10
    ) -> List[Dict]:
        """Retrieve memories for an agent"""

        # Determine user_id based on memory type
        if memory_type == "feedback":
            user_id = f"agent_{agent_id}_feedback"
        elif memory_type == "learning":
            user_id = f"agent_{agent_id}_learning"
        else:
            user_id = f"agent_{agent_id}"

        # Search memories
        memories = self.memory.search(
            query=memory_type or "all",
            user_id=user_id,
            limit=limit
        )

        # Parse and return
        parsed_memories = []
        for mem in memories:
            try:
                data = json.loads(mem.get("memory", "{}"))
                parsed_memories.append(data)
            except:
                continue

        return parsed_memories

    async def find_similar_decisions(
        self,
        agent_id: str,
        input_data: Dict,
        limit: int = 5
    ) -> List[Dict]:
        """Find similar past decisions for an agent"""

        # Search for similar inputs
        query = json.dumps(input_data)
        similar = self.memory.search(
            query=query,
            user_id=f"agent_{agent_id}",
            limit=limit
        )

        results = []
        for mem in similar:
            try:
                data = json.loads(mem.get("memory", "{}"))
                if data.get("type") == "decision":
                    results.append(data)
            except:
                continue

        return results

    async def get_learning_history(
        self,
        agent_id: str,
        days: int = 30
    ) -> Dict[str, Any]:
        """Get learning history and improvements for an agent"""

        # Retrieve all learnings
        learnings = await self.retrieve_agent_memories(
            agent_id,
            memory_type="learning",
            limit=100
        )

        # Retrieve feedback
        feedback = await self.retrieve_agent_memories(
            agent_id,
            memory_type="feedback",
            limit=100
        )

        # Analyze patterns
        error_patterns = {}
        success_patterns = {}
        improvements = []

        for fb in feedback:
            pattern = fb.get("pattern")
            if pattern:
                if pattern not in error_patterns:
                    error_patterns[pattern] = 0
                error_patterns[pattern] += 1

        for learn in learnings:
            if learn.get("applied"):
                improvements.append({
                    "learning": learn.get("learning"),
                    "impact": learn.get("impact"),
                    "date": learn.get("timestamp")
                })

        return {
            "agent_id": agent_id,
            "total_feedback": len(feedback),
            "total_learnings": len(learnings),
            "error_patterns": error_patterns,
            "improvements": improvements,
            "success_patterns": success_patterns
        }

    async def apply_learnings(
        self,
        agent_id: str,
        agent_instance: Any
    ) -> Dict[str, Any]:
        """Apply stored learnings to an agent"""

        # Retrieve unapplied learnings
        learnings = await self.retrieve_agent_memories(
            agent_id,
            memory_type="learning",
            limit=50
        )

        applied = []
        failed = []

        for learning in learnings:
            if not learning.get("applied"):
                try:
                    # Apply learning to agent
                    if hasattr(agent_instance, 'apply_learning'):
                        success = await agent_instance.apply_learning(learning)
                        if success:
                            learning["applied"] = True
                            learning["applied_at"] = datetime.now().isoformat()
                            applied.append(learning)
                        else:
                            failed.append(learning)
                except Exception as e:
                    failed.append({
                        "learning": learning,
                        "error": str(e)
                    })

        return {
            "applied_count": len(applied),
            "failed_count": len(failed),
            "applied": applied,
            "failed": failed
        }

    async def cross_agent_learning(
        self,
        source_agent: str,
        target_agents: List[str],
        pattern_type: str = None
    ) -> Dict[str, Any]:
        """Share learnings from one agent to others"""

        # Get source agent's successful patterns
        source_learnings = await self.retrieve_agent_memories(
            source_agent,
            memory_type="learning",
            limit=20
        )

        # Filter by pattern type if specified
        if pattern_type:
            source_learnings = [
                l for l in source_learnings
                if l.get("learning", {}).get("type") == pattern_type
            ]

        # Share with target agents
        shared = {}
        for target in target_agents:
            shared[target] = []
            for learning in source_learnings:
                # Adapt learning for target agent
                adapted = {
                    **learning,
                    "source_agent": source_agent,
                    "shared_at": datetime.now().isoformat()
                }

                # Store for target agent
                memory_id = await self.store_learning(target, adapted)
                shared[target].append(memory_id)

        return {
            "source": source_agent,
            "targets": target_agents,
            "patterns_shared": len(source_learnings),
            "sharing_details": shared
        }

    async def get_system_intelligence(self) -> Dict[str, Any]:
        """Get system-wide intelligence and meta-insights"""

        # This would analyze across all agents
        # For now, return placeholder
        return {
            "total_decisions": 0,
            "total_feedback": 0,
            "total_learnings": 0,
            "common_errors": [],
            "successful_patterns": [],
            "improvement_rate": 0.0,
            "meta_insights": []
        }


class LearningEngine:
    """
    Processes feedback and generates learnings for agents.
    Works with MemoryManager to store and apply improvements.
    """

    def __init__(self, memory_manager: MemoryManager):
        self.memory = memory_manager

    async def process_feedback(
        self,
        agent_id: str,
        feedback: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Process feedback and generate learning"""

        # Store feedback
        feedback_id = await self.memory.store_feedback(
            agent_id,
            feedback.get("decision_id"),
            feedback
        )

        # Generate learning from feedback
        learning = self.generate_learning(feedback)

        # Store learning
        learning_id = await self.memory.store_learning(agent_id, learning)

        # Check for patterns
        similar_feedback = await self.memory.retrieve_agent_memories(
            agent_id,
            memory_type="feedback",
            limit=10
        )

        pattern_detected = self.detect_pattern(feedback, similar_feedback)

        return {
            "feedback_id": feedback_id,
            "learning_id": learning_id,
            "learning": learning,
            "pattern_detected": pattern_detected
        }

    def generate_learning(self, feedback: Dict) -> Dict[str, Any]:
        """Generate a learning from feedback"""

        return {
            "type": "correction",
            "trigger": feedback.get("what_was_wrong"),
            "correct_behavior": feedback.get("correct_answer"),
            "reasoning": feedback.get("why_wrong"),
            "confidence_adjustment": -0.1 if feedback.get("severity", 3) > 3 else -0.05,
            "pattern": feedback.get("pattern"),
            "rule": feedback.get("rule")
        }

    def detect_pattern(
        self,
        current: Dict,
        historical: List[Dict]
    ) -> Optional[Dict]:
        """Detect patterns in feedback"""

        # Simple pattern detection
        similar_count = 0
        for hist in historical:
            if hist.get("what_was_wrong") == current.get("what_was_wrong"):
                similar_count += 1

        if similar_count >= 3:
            return {
                "pattern_type": "repeated_error",
                "frequency": similar_count,
                "description": current.get("what_was_wrong"),
                "action_needed": "systematic_correction"
            }

        return None
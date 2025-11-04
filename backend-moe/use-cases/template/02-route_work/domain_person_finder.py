"""
Domain-Specific Person Finder Template
=====================================

This template shows how to implement domain-specific work routing.
Replace 'domain' with your actual domain name throughout this file.
"""

from typing import Dict, List, Any, Optional
from ..config import get_domain_config, get_quality_thresholds
from backend_moe.src.routing.person_finder import PersonFinder
from backend_moe.src.routing.routing_context import RoutingContext

class DomainPersonFinder(PersonFinder):
    """
    Domain-specific work router that finds the right person for domain tasks.

    This class inherits from PersonFinder (crystal clear naming) and implements
    domain-specific logic for routing work to the most appropriate worker.
    """

    def __init__(self):
        super().__init__()
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()
        self.domain_name = self.domain_config["domain"]["name"]

    async def find_best_person_for_job(
        self,
        job_description: Dict[str, Any],
        context: RoutingContext
    ) -> Dict[str, Any]:
        """
        Find the best person to handle this domain-specific job.

        Args:
            job_description: Details about the work to be done
            context: Routing context with requirements and constraints

        Returns:
            Dictionary with selected worker and routing decision details
        """

        # Step 1: Analyze the job requirements
        job_analysis = await self._analyze_job_requirements(job_description)

        # Step 2: Get available workers for this domain
        available_workers = await self._get_domain_workers(context)

        # Step 3: Score each worker for this specific job
        worker_scores = await self._score_workers_for_job(
            available_workers,
            job_analysis,
            context
        )

        # Step 4: Select the best worker
        best_worker = await self._select_best_worker(worker_scores, context)

        # Step 5: Create routing decision
        routing_decision = {
            "selected_worker": best_worker,
            "confidence": best_worker.get("suitability_score", 0.8),
            "reasoning": self._create_routing_reasoning(best_worker, job_analysis),
            "alternatives": [w for w in worker_scores if w["worker_id"] != best_worker["worker_id"]][:3],
            "domain": self.domain_name,
            "job_analysis": job_analysis
        }

        return routing_decision

    async def _analyze_job_requirements(self, job_description: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze what this job requires in domain-specific terms.

        Override this method to implement your domain's job analysis logic.
        """
        # Example domain-specific analysis
        job_complexity = self._assess_job_complexity(job_description)
        required_skills = self._extract_required_skills(job_description)
        quality_requirements = self._determine_quality_requirements(job_description)

        return {
            "complexity": job_complexity,
            "required_skills": required_skills,
            "quality_requirements": quality_requirements,
            "estimated_time_minutes": self._estimate_processing_time(job_description),
            "domain_specific_factors": self._analyze_domain_factors(job_description)
        }

    def _assess_job_complexity(self, job_description: Dict[str, Any]) -> str:
        """
        Assess how complex this job is for your domain.

        Returns: "simple", "moderate", "complex", or "expert_level"
        """
        # TODO: Implement domain-specific complexity assessment
        # Examples:
        # - Simple: Standard, routine tasks
        # - Moderate: Requires some domain knowledge
        # - Complex: Requires significant expertise
        # - Expert: Requires deep specialization

        return "moderate"  # Default for template

    def _extract_required_skills(self, job_description: Dict[str, Any]) -> List[str]:
        """
        Extract what skills are needed for this job.

        Returns: List of required skills/capabilities
        """
        # TODO: Implement domain-specific skill extraction
        # Examples:
        # Medical: ["radiology", "pathology", "clinical_experience"]
        # Financial: ["risk_analysis", "market_knowledge", "regulatory_compliance"]
        # Content: ["content_policy", "cultural_awareness", "language_expertise"]

        return ["domain_knowledge", "quality_analysis"]  # Default for template

    def _determine_quality_requirements(self, job_description: Dict[str, Any]) -> Dict[str, Any]:
        """
        Determine quality requirements for this specific job.
        """
        base_requirements = self.quality_thresholds

        # Adjust based on job characteristics
        # TODO: Implement domain-specific quality adjustments

        return {
            "min_confidence": base_requirements["min_confidence"],
            "requires_human_review": job_description.get("high_stakes", False),
            "quality_dimensions": base_requirements["quality_dimensions"]
        }

    def _estimate_processing_time(self, job_description: Dict[str, Any]) -> int:
        """
        Estimate how long this job should take in minutes.
        """
        # TODO: Implement domain-specific time estimation
        # Consider factors like:
        # - Data size/complexity
        # - Required analysis depth
        # - Domain-specific processing requirements

        return self.domain_config["performance"]["target_latency_seconds"] // 60

    def _analyze_domain_factors(self, job_description: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze domain-specific factors that affect routing.

        Override this method with your domain's specific considerations.
        """
        # TODO: Implement domain-specific factor analysis
        # Examples:
        # Medical: regulatory requirements, patient privacy, clinical protocols
        # Financial: compliance rules, risk levels, market conditions
        # Content: content policies, cultural sensitivity, language requirements

        return {
            "regulatory_requirements": [],
            "special_handling": False,
            "domain_constraints": {}
        }

    async def _get_domain_workers(self, context: RoutingContext) -> List[Dict[str, Any]]:
        """
        Get workers who can handle this domain.
        """
        # Get all available workers
        all_workers = await self.get_available_workers(context)

        # Filter for domain-capable workers
        domain_workers = []
        for worker in all_workers:
            if self._can_handle_domain(worker):
                domain_workers.append(worker)

        return domain_workers

    def _can_handle_domain(self, worker: Dict[str, Any]) -> bool:
        """
        Check if a worker can handle this domain.
        """
        worker_domains = worker.get("domains", [])
        worker_capabilities = worker.get("capabilities", [])

        # Check if worker supports this domain
        if self.domain_name in worker_domains or "general" in worker_domains:
            return True

        # Check if worker has required capabilities
        required_capabilities = self.domain_config["workers"]["supported_worker_types"]
        if any(cap in worker_capabilities for cap in required_capabilities):
            return True

        return False

    async def _score_workers_for_job(
        self,
        workers: List[Dict[str, Any]],
        job_analysis: Dict[str, Any],
        context: RoutingContext
    ) -> List[Dict[str, Any]]:
        """
        Score each worker for this specific job.
        """
        scored_workers = []

        for worker in workers:
            score = await self._calculate_worker_score(worker, job_analysis, context)
            worker_with_score = {**worker, "suitability_score": score}
            scored_workers.append(worker_with_score)

        # Sort by score (highest first)
        scored_workers.sort(key=lambda w: w["suitability_score"], reverse=True)

        return scored_workers

    async def _calculate_worker_score(
        self,
        worker: Dict[str, Any],
        job_analysis: Dict[str, Any],
        context: RoutingContext
    ) -> float:
        """
        Calculate how suitable a worker is for this job.
        """
        score = 0.0

        # Domain expertise (40% of score)
        domain_score = self._score_domain_expertise(worker, job_analysis)
        score += domain_score * 0.4

        # Skill match (30% of score)
        skill_score = self._score_skill_match(worker, job_analysis)
        score += skill_score * 0.3

        # Performance history (20% of score)
        performance_score = self._score_performance_history(worker)
        score += performance_score * 0.2

        # Availability (10% of score)
        availability_score = self._score_availability(worker, context)
        score += availability_score * 0.1

        return min(1.0, max(0.0, score))

    def _score_domain_expertise(self, worker: Dict[str, Any], job_analysis: Dict[str, Any]) -> float:
        """Score worker's domain expertise for this job."""
        # TODO: Implement domain-specific expertise scoring
        return 0.8  # Default score

    def _score_skill_match(self, worker: Dict[str, Any], job_analysis: Dict[str, Any]) -> float:
        """Score how well worker's skills match job requirements."""
        # TODO: Implement skill matching logic
        return 0.8  # Default score

    def _score_performance_history(self, worker: Dict[str, Any]) -> float:
        """Score worker's historical performance."""
        metrics = worker.get("metrics", {})
        success_rate = metrics.get("success_rate", 0.8)
        avg_confidence = metrics.get("avg_confidence", 0.8)

        return (success_rate + avg_confidence) / 2

    def _score_availability(self, worker: Dict[str, Any], context: RoutingContext) -> float:
        """Score worker's current availability."""
        load_factor = worker.get("load_factor", 0.0)
        is_available = worker.get("is_available", True)

        if not is_available:
            return 0.0

        # Lower load factor = higher availability score
        return 1.0 - load_factor

    async def _select_best_worker(
        self,
        scored_workers: List[Dict[str, Any]],
        context: RoutingContext
    ) -> Dict[str, Any]:
        """
        Select the best worker from scored candidates.
        """
        if not scored_workers:
            raise ValueError("No workers available for this domain")

        # Get the highest scoring worker
        best_worker = scored_workers[0]

        # Check if score meets minimum threshold
        min_score = self.quality_thresholds["min_confidence"]
        if best_worker["suitability_score"] < min_score:
            # Consider escalation or fallback strategies
            best_worker = await self._handle_low_confidence_routing(scored_workers, context)

        return best_worker

    async def _handle_low_confidence_routing(
        self,
        scored_workers: List[Dict[str, Any]],
        context: RoutingContext
    ) -> Dict[str, Any]:
        """
        Handle cases where no worker meets confidence threshold.
        """
        # Strategy 1: Use best available worker but flag for review
        best_worker = scored_workers[0] if scored_workers else None

        if best_worker:
            best_worker["requires_human_review"] = True
            best_worker["low_confidence_routing"] = True

        # Strategy 2: Could escalate to human worker
        # Strategy 3: Could request additional context
        # Strategy 4: Could defer the task

        return best_worker

    def _create_routing_reasoning(
        self,
        selected_worker: Dict[str, Any],
        job_analysis: Dict[str, Any]
    ) -> str:
        """
        Create human-readable explanation for routing decision.
        """
        worker_name = selected_worker.get("name", "Unknown Worker")
        score = selected_worker.get("suitability_score", 0.0)
        complexity = job_analysis.get("complexity", "unknown")

        reasoning = (
            f"Selected {worker_name} (confidence: {score:.2f}) "
            f"for {complexity} complexity {self.domain_name} task. "
        )

        # Add domain-specific reasoning
        if score > 0.9:
            reasoning += "Excellent match for requirements."
        elif score > 0.8:
            reasoning += "Good match for requirements."
        elif score > 0.7:
            reasoning += "Adequate match, may require review."
        else:
            reasoning += "Best available option, human review recommended."

        return reasoning

# Example usage and testing
if __name__ == "__main__":
    import asyncio

    async def test_domain_person_finder():
        """Test the domain person finder with sample data."""
        finder = DomainPersonFinder()

        # Sample job
        job = {
            "task_type": "domain_analysis",
            "data": {"content": "Sample domain-specific content"},
            "priority": "normal",
            "client_id": "test_client"
        }

        # Sample context
        context = RoutingContext(
            request_id="test_001",
            priority="normal",
            timeout_seconds=300
        )

        # Test routing
        try:
            result = await finder.find_best_person_for_job(job, context)
            print("✅ Routing successful!")
            print(f"   Selected: {result['selected_worker']['name']}")
            print(f"   Confidence: {result['confidence']:.2f}")
            print(f"   Reasoning: {result['reasoning']}")

        except Exception as e:
            print(f"❌ Routing failed: {e}")

    # Run test
    asyncio.run(test_domain_person_finder())
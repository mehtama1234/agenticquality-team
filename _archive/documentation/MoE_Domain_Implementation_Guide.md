# MoE Domain Implementation Guide

## Overview

This guide shows how to implement new domains in the Mixture of Experts (MoE) system. The architecture follows the **WHO** (routing), **HOW** (aggregation), **DID IT WORK** (evaluation) framework with domain-specific customizations.

## Core Principle

Each domain has a specific **business outcome** and prioritizes different dimensions of the 10-dimensional evaluation framework:

- **Accuracy**: Correctness of outputs
- **Safety**: Risk management and harm prevention
- **Compliance**: Regulatory and policy adherence
- **Fairness**: Bias prevention and equitable treatment
- **Transparency**: Explainability and interpretability
- **Reliability**: Consistent performance over time
- **Oversight**: Human monitoring and control
- **Impact**: Business value generation
- **Learning**: Adaptation and improvement capability
- **Speed**: Response time and throughput

## Step-by-Step Domain Implementation

### 1. Domain Configuration

Create a domain configuration class that defines the business outcome and dimensional priorities.

```python
# backend/src/moe/domains/{domain_name}_domain.py

from .base import BaseDomain, RiskProfile

class YourDomain(BaseDomain):
    def __init__(self):
        # Define dimensional weights (must sum to 1.0)
        dimensional_weights = {
            'dimension1': 0.30,  # Highest priority
            'dimension2': 0.25,  # Second priority
            'dimension3': 0.15,  # Third priority
            # ... distribute remaining 0.30 across other dimensions
        }

        # Define domain-specific requirements
        requirements = {
            'requirement1': 'value1',
            'requirement2': 'value2',
            # Domain-specific constraints and parameters
        }

        super().__init__(
            domain_name="your_domain_name",
            business_outcome="your_business_outcome",  # Key success metric
            dimensional_weights=dimensional_weights,
            risk_profile=RiskProfile.APPROPRIATE_LEVEL,  # LIFE_CRITICAL, SAFETY_CRITICAL, KNOWLEDGE_WORK, PROCESS_EFFICIENCY
            domain_requirements=requirements
        )
```

### 2. Specialized Agents

Create agents optimized for your domain's specific tasks and requirements.

```python
# backend/src/moe/agents/{domain_name}_agents.py

from .base import BaseAgent
from ..tasks.{domain_name}_task import YourTask, YourResult

class SpecializedAgent1(BaseAgent):
    def __init__(self, agent_id: str):
        # Define agent's dimensional capabilities (0-1 scale)
        dimensional_capabilities = {
            'dimension1': 0.95,  # Strong in domain's priority dimension
            'dimension2': 0.80,  # Good in secondary dimensions
            'dimension3': 0.60,  # Adequate in others
            # ... define all 10 dimensions
        }

        super().__init__(
            agent_id=agent_id,
            agent_type="specialized_agent_1",
            dimensional_capabilities=dimensional_capabilities,
            specializations=["specialization1", "specialization2"]
        )

    async def process_task(self, task: YourTask) -> YourResult:
        # Implement domain-specific task processing
        start_time = self._get_current_time()

        # Your domain-specific logic here
        result_data = self._process_domain_task(task)

        end_time = self._get_current_time()

        return YourResult(
            agent_id=self.agent_id,
            task_id=task.task_id,
            result_data=result_data,
            processing_time=end_time - start_time,
            confidence=self._calculate_confidence(result_data),
            domain_specific_metrics=self._calculate_domain_metrics(result_data)
        )
```

### 3. Task and Result Structures

Define domain-specific task and result classes.

```python
# backend/src/moe/tasks/{domain_name}_task.py

from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from .base import BaseTask, BaseResult

@dataclass
class YourTask(BaseTask):
    # Domain-specific task fields
    domain_field1: str
    domain_field2: float
    domain_field3: Dict[str, Any]

    # Domain-specific parameters
    domain_requirements: Dict[str, Any]
    domain_constraints: Dict[str, Any]

    def __post_init__(self):
        super().__post_init__()
        self.complexity_level = self._assess_domain_complexity()

    def _assess_domain_complexity(self) -> str:
        # Implement domain-specific complexity assessment
        complexity_score = 0

        # Add complexity factors specific to your domain
        if self.domain_field2 > threshold1:
            complexity_score += 2
        # ... more domain-specific complexity rules

        if complexity_score >= 6:
            return 'high'
        elif complexity_score >= 3:
            return 'medium'
        else:
            return 'low'

@dataclass
class YourResult(BaseResult):
    # Domain-specific result fields
    result_data: Dict[str, Any]
    domain_specific_metrics: Dict[str, float]

    # Optional domain-specific fields
    domain_confidence: Optional[float] = None
    domain_metadata: Optional[Dict[str, Any]] = None
```

### 4. Routing Logic

Implement domain-specific routing decisions.

```python
# backend/src/moe/routing/{domain_name}_router.py

from .base import BaseRouter
from ..tasks.{domain_name}_task import YourTask

class YourDomainRouter(BaseRouter):
    def __init__(self, domain_config, agent_manager):
        super().__init__(domain_config, agent_manager)

        # Domain-specific routing parameters
        self.domain_priority_multiplier = 2.0
        self.domain_specific_adjustments = {
            'condition1': {'dimension1': 1.5, 'dimension2': 0.8},
            'condition2': {'dimension1': 0.9, 'dimension2': 1.3}
        }

    def route_task(self, task: YourTask) -> Dict[str, Any]:
        # Assess domain-specific requirements
        task_requirements = self._assess_domain_requirements(task)

        # Get available agents
        available_agents = self._get_available_agents()

        # Score agents for this domain task
        agent_scores = self._score_agents_for_domain(task, available_agents, task_requirements)

        # Select optimal agent combination
        selected_agents = self._select_optimal_combination(task, agent_scores, task_requirements)

        # Generate routing strategy
        routing_strategy = self._determine_domain_strategy(task, selected_agents)

        return {
            'selected_agents': selected_agents,
            'strategy': routing_strategy,
            'confidence_scores': {agent.agent_id: score for agent, score in agent_scores.items()},
            'complexity_assessment': task_requirements,
            'metadata': {
                'routing_rationale': self._explain_domain_routing(task, selected_agents),
                'domain_conditions': task.domain_requirements
            }
        }

    def _assess_domain_requirements(self, task: YourTask) -> Dict[str, Any]:
        # Implement domain-specific requirement assessment
        requirements = {
            'priority_requirement': False,
            'special_handling_needed': False,
            # ... domain-specific requirements
        }

        # Domain-specific logic to assess requirements
        if task.domain_field2 > some_threshold:
            requirements['priority_requirement'] = True

        return requirements
```

### 5. Aggregation Strategies

Create domain-specific result aggregation.

```python
# backend/src/moe/aggregation/{domain_name}_aggregator.py

from .base import BaseAggregator
from ..tasks.{domain_name}_task import YourTask, YourResult

class YourDomainAggregator(BaseAggregator):
    def __init__(self, domain_config):
        super().__init__(domain_config)

        # Domain-specific aggregation strategies
        self.aggregation_strategies = {
            'domain_strategy_1': self._domain_strategy_1_aggregation,
            'domain_strategy_2': self._domain_strategy_2_aggregation,
            'domain_consensus': self._domain_consensus_aggregation
        }

    def aggregate_results(self, task: YourTask, results: List[YourResult]) -> YourResult:
        if not results:
            raise ValueError("No results to aggregate")

        if len(results) == 1:
            return results[0]

        # Select aggregation strategy based on domain requirements
        strategy = self._select_domain_aggregation_strategy(task, results)

        # Apply the selected strategy
        aggregated_result = self.aggregation_strategies[strategy](task, results)

        # Add domain-specific metadata
        aggregated_result.aggregation_metadata = {
            'strategy_used': strategy,
            'input_results_count': len(results),
            'domain_business_outcome': self.domain_config.business_outcome,
            'domain_specific_aggregation_metrics': self._calculate_domain_aggregation_metrics(results)
        }

        return aggregated_result

    def _select_domain_aggregation_strategy(self, task: YourTask, results: List[YourResult]) -> str:
        # Domain-specific strategy selection logic
        if task.complexity_level == 'high':
            return 'domain_consensus'
        elif len(results) > 2:
            return 'domain_strategy_1'
        else:
            return 'domain_strategy_2'
```

### 6. Evaluation Methods

Implement domain-specific evaluation focusing on business outcomes.

```python
# backend/src/moe/evaluation/{domain_name}_evaluator.py

from .base import BaseEvaluator, EvaluationResult, EvaluationMethod
from ..tasks.{domain_name}_task import YourResult

class YourDomainEvaluator(BaseEvaluator):
    def __init__(self, domain_config):
        super().__init__(domain_config)
        self.domain_thresholds = {
            'dimension1': 0.85,  # High threshold for priority dimension
            'dimension2': 0.75,  # Medium threshold for secondary dimensions
            # ... define thresholds for all dimensions
        }

    def evaluate_simulation(self, task, agent_results: List[YourResult]) -> EvaluationResult:
        dimensional_scores = {}

        for dimension in self.dimensional_weights.keys():
            if dimension == 'priority_dimension':
                dimensional_scores[dimension] = self._simulate_priority_dimension(agent_results, task)
            elif dimension == 'secondary_dimension':
                dimensional_scores[dimension] = self._simulate_secondary_dimension(agent_results, task)
            else:
                dimensional_scores[dimension] = self._simulate_general_dimension(dimension, agent_results)

        weighted_score = self.calculate_weighted_score(dimensional_scores)
        business_outcome = self.evaluate_business_outcome(dimensional_scores)

        return EvaluationResult(
            method=EvaluationMethod.SIMULATION,
            dimensional_scores=dimensional_scores,
            weighted_score=weighted_score,
            business_outcome_achieved=business_outcome,
            metadata={
                'simulation_type': 'domain_specific_projection',
                'domain_conditions': task.domain_requirements
            },
            evaluation_timestamp=datetime.now().isoformat()
        )

    def evaluate_business_outcome(self, dimensional_scores: Dict[str, float],
                                business_threshold: float = 0.8) -> bool:
        """
        Override to implement domain-specific business outcome evaluation.
        This is where you define what "success" means for your domain.
        """
        weighted_score = self.calculate_weighted_score(dimensional_scores)

        # Domain-specific success criteria
        priority_dimension_met = dimensional_scores.get('priority_dimension', 0.0) >= self.domain_thresholds['priority_dimension']
        overall_threshold_met = weighted_score >= business_threshold

        # Must meet both priority dimension and overall threshold
        return priority_dimension_met and overall_threshold_met
```

### 7. Learning Engine

Create domain-specific learning and adaptation.

```python
# backend/src/moe/learning/{domain_name}_learning_engine.py

from .base import BaseLearningEngine, LearningUpdate, LearningTrigger

class YourDomainLearningEngine(BaseLearningEngine):
    def __init__(self, domain_config, evaluation_history_limit: int = 1000):
        super().__init__(domain_config, evaluation_history_limit)

        # Domain-specific learning parameters
        self.domain_degradation_threshold = 0.1
        self.domain_specific_threshold = 0.8
        self.learning_rate = 0.1

    def detect_learning_opportunities(self) -> List[LearningTrigger]:
        triggers = []

        # Domain-specific degradation detection
        if self._detect_domain_specific_degradation():
            triggers.append(LearningTrigger.PERFORMANCE_DEGRADATION)

        # Domain condition changes
        if self._detect_domain_condition_changes():
            triggers.append(LearningTrigger.DOMAIN_SHIFT)

        # New domain capabilities
        if self._detect_new_domain_capabilities():
            triggers.append(LearningTrigger.NEW_AGENT_AVAILABLE)

        return triggers

    def generate_learning_updates(self, triggers: List[LearningTrigger]) -> List[LearningUpdate]:
        updates = []

        for trigger in triggers:
            if trigger == LearningTrigger.PERFORMANCE_DEGRADATION:
                updates.extend(self._generate_domain_improvement_updates())
            elif trigger == LearningTrigger.DOMAIN_SHIFT:
                updates.extend(self._generate_domain_adaptation_updates())
            # ... handle other triggers

        return updates
```

### 8. Main System Orchestrator

Create the main system that ties everything together.

```python
# backend/src/moe/{domain_name}_moe_system.py

from .domains.{domain_name}_domain import YourDomain
from .agents.agent_manager import AgentManager
from .tasks.{domain_name}_task import YourTask, YourResult
from .routing.{domain_name}_router import YourDomainRouter
from .aggregation.{domain_name}_aggregator import YourDomainAggregator
from .evaluation.{domain_name}_evaluator import YourDomainEvaluator
from .learning.{domain_name}_learning_engine import YourDomainLearningEngine

class YourDomainMoESystem:
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        self.config = config or {}

        # Initialize domain configuration
        self.domain = YourDomain()

        # Initialize system components
        self.agent_manager = AgentManager(self.domain)
        self.router = YourDomainRouter(self.domain, self.agent_manager)
        self.aggregator = YourDomainAggregator(self.domain)
        self.evaluator = YourDomainEvaluator(self.domain)
        self.learning_engine = YourDomainLearningEngine(self.domain)

        # Domain-specific system state
        self.active_tasks = {}
        self.completed_tasks = {}
        self.domain_specific_metrics = {
            'total_tasks_processed': 0,
            'successful_outcomes': 0,
            'business_value_generated': 0.0,
            # ... domain-specific metrics
        }

    async def process_domain_task(self, task: YourTask,
                                 evaluation_methods: List[EvaluationMethod] = None) -> Dict[str, Any]:
        """Main entry point for processing domain-specific tasks"""

        # WHO: Route the task
        routing_decision = await self._route_domain_task(task)

        # Execute the task
        agent_results = await self._execute_domain_task(task, routing_decision)

        # HOW: Aggregate results
        aggregated_result = await self._aggregate_domain_results(task, agent_results)

        # DID IT WORK: Evaluate for business outcome
        evaluation_results = await self._evaluate_domain_performance(task, agent_results,
                                                                   aggregated_result, evaluation_methods)

        # Learn from results
        learning_updates = await self._learn_from_domain_results(task, evaluation_results)

        # Update domain-specific metrics
        self._update_domain_metrics(task, aggregated_result, evaluation_results)

        return {
            'task': task,
            'routing_decision': routing_decision,
            'agent_results': agent_results,
            'aggregated_result': aggregated_result,
            'evaluation_results': evaluation_results,
            'learning_updates': learning_updates,
            'completion_timestamp': datetime.now().isoformat()
        }
```

## Domain Implementation Checklist

- [ ] **Domain Configuration**: Define business outcome and dimensional weights
- [ ] **Specialized Agents**: Create 3-5 agents with appropriate capabilities
- [ ] **Task Structure**: Define domain-specific task and result classes
- [ ] **Routing Logic**: Implement domain-aware agent selection
- [ ] **Aggregation Strategies**: Create 3-4 aggregation approaches
- [ ] **Evaluation Methods**: Implement all three evaluation types (simulation, golden dataset, real world)
- [ ] **Learning Engine**: Define domain-specific learning triggers and updates
- [ ] **Main Orchestrator**: Tie all components together
- [ ] **Testing**: Validate with domain-specific scenarios

## Next Steps

After implementing these components:

1. **Register the domain** in the system
2. **Create domain-specific agents** and add them to the agent manager
3. **Test with sample tasks** to validate the implementation
4. **Monitor business outcomes** to ensure the system achieves domain objectives
5. **Iterate and improve** based on real-world performance

This architecture ensures each domain can have completely different priorities and success metrics while maintaining the same underlying framework and evaluation approach.
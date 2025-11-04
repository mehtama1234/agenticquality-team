# Financial Trading Domain Implementation

## Overview

The Financial Trading domain is designed for tasks where **profitable trades** is the business outcome. This domain prioritizes speed, compliance, and risk management to generate positive returns while maintaining regulatory adherence and managing downside risk.

## Domain Configuration

### Business Outcome: Profitable Trades

The trading domain focuses on making trading decisions that generate positive risk-adjusted returns while adhering to regulatory requirements and risk management constraints.

### Dimensional Weights

```python
# backend/src/moe/domains/financial_trading_domain.py

dimensional_weights = {
    'speed': 0.25,         # Critical - milliseconds matter in trading
    'compliance': 0.20,    # Regulatory requirements are non-negotiable
    'reliability': 0.15,   # System uptime crucial for market opportunities
    'safety': 0.12,        # Risk management and capital preservation
    'impact': 0.10,        # Direct P&L contribution
    'accuracy': 0.08,      # Good enough > perfect in fast markets
    'oversight': 0.05,     # Audit trails and monitoring
    'transparency': 0.03,  # Black box acceptable if profitable
    'fairness': 0.01,      # Market efficiency considerations
    'learning': 0.01       # Adaptation important but secondary to performance
}
```

### Risk Profile
- **SAFETY_CRITICAL**: High financial stakes, regulatory oversight, potential market impact

### Requirements
```python
requirements = {
    'latency_sla_ms': 50,                    # Maximum execution latency
    'uptime_requirement': 0.9999,           # 99.99% system availability
    'regulatory_compliance': ['MiFID II', 'Dodd-Frank', 'Basel III'],
    'risk_limits': {
        'max_position_size': 1000000,        # $1M position limit
        'max_daily_loss': 50000,             # $50K daily loss limit
        'var_limit': 100000                  # $100K VaR limit
    },
    'audit_trail_required': True,
    'real_time_monitoring': True
}
```

## Agent Specializations

### 1. High-Frequency Trading Agent
**Purpose**: Ultra-fast execution for time-sensitive opportunities

```python
dimensional_capabilities = {
    'speed': 0.95,         # Extremely fast execution (<50ms)
    'reliability': 0.90,   # Consistent performance
    'compliance': 0.85,    # Regulatory aware algorithms
    'safety': 0.80,        # Built-in risk controls
    'impact': 0.75,        # Moderate P&L per trade, high volume
    'accuracy': 0.70,      # Good enough for speed requirements
    'oversight': 0.60,     # Automated monitoring
    'transparency': 0.30,  # Black box algorithms acceptable
    'fairness': 0.40,      # Market making can provide liquidity
    'learning': 0.50       # Pattern recognition capabilities
}

specializations = ["market_making", "arbitrage", "momentum_trading"]
```

### 2. Quantitative Research Agent
**Purpose**: Data-driven analysis and model-based trading

```python
dimensional_capabilities = {
    'accuracy': 0.95,      # Highly accurate models and predictions
    'learning': 0.90,      # Advanced adaptive algorithms
    'safety': 0.85,        # Sophisticated risk modeling
    'transparency': 0.80,  # Explainable models and features
    'impact': 0.85,        # High P&L potential from insights
    'compliance': 0.70,    # Model validation and documentation
    'oversight': 0.75,     # Model monitoring and performance tracking
    'reliability': 0.75,   # Consistent but requires market data
    'fairness': 0.60,      # Focus on market efficiency
    'speed': 0.40          # Thorough analysis takes time
}

specializations = ["statistical_arbitrage", "factor_modeling", "risk_management"]
```

### 3. Human Trader Agent
**Purpose**: Discretionary trading and oversight for complex situations

```python
dimensional_capabilities = {
    'oversight': 0.95,     # Human judgment and intuition
    'transparency': 0.90,  # Can explain reasoning and decisions
    'fairness': 0.85,      # Ethical trading considerations
    'compliance': 0.80,    # Deep regulatory knowledge
    'safety': 0.85,        # Risk awareness and experience
    'learning': 0.70,      # Experience-based pattern recognition
    'impact': 0.75,        # Good P&L from experience (varies by trader)
    'accuracy': 0.70,      # Human intuition can be very accurate
    'reliability': 0.60,   # Human variability and emotions
    'speed': 0.30          # Much slower than algorithmic execution
}

specializations = ["discretionary_trading", "risk_oversight", "market_intuition"]
```

### 4. Risk Management Agent
**Purpose**: Risk assessment, monitoring, and control

```python
dimensional_capabilities = {
    'safety': 0.98,        # Primary focus on risk control
    'oversight': 0.95,     # Continuous monitoring of all positions
    'compliance': 0.90,    # Regulatory capital and risk requirements
    'reliability': 0.85,   # Consistent risk measurement and control
    'transparency': 0.80,  # Clear risk reporting and explanations
    'accuracy': 0.75,      # Precise risk calculations
    'learning': 0.70,      # Adaptive risk models
    'impact': 0.60,        # Defensive contribution to P&L
    'fairness': 0.50,      # Risk-focused rather than market fairness
    'speed': 0.65          # Fast enough for risk management needs
}

specializations = ["var_calculation", "stress_testing", "limit_monitoring"]
```

## Task Structure

### Trading Task Definition

```python
@dataclass
class TradingTask(BaseTask):
    # Core trading fields
    symbol: str                        # Trading instrument
    current_price: float               # Current market price
    market_signal: float               # Signal strength (-1 to 1)
    max_quantity: int                  # Maximum position size allowed
    order_type: str                    # 'market', 'limit', 'stop'
    time_horizon: str                  # 'milliseconds', 'minutes', 'hours', 'days'

    # Market data and conditions
    bid_ask_spread: float              # Market liquidity indicator
    volume: int                        # Trading volume
    volatility: float                  # Price volatility measure
    market_conditions: Dict[str, Any]  # Market regime, news, etc.

    # Risk and compliance
    risk_limits: Dict[str, float]      # Position and loss limits
    portfolio_context: Dict[str, Any]  # Current portfolio state
    correlation_data: Dict[str, float] # Asset correlations

    def _assess_trading_complexity(self) -> str:
        complexity_score = 0

        # Market volatility impact
        if self.volatility > 0.3:
            complexity_score += 2
        elif self.volatility > 0.15:
            complexity_score += 1

        # Liquidity constraints
        if self.bid_ask_spread > 0.01:
            complexity_score += 2

        # Size impact
        if self.max_quantity > 10000:
            complexity_score += 2

        # Time pressure
        if self.time_horizon == 'milliseconds':
            complexity_score += 3
        elif self.time_horizon == 'minutes':
            complexity_score += 2

        # Market stress
        if self.market_conditions.get('market_regime') == 'crisis':
            complexity_score += 3

        return 'high' if complexity_score >= 8 else 'medium' if complexity_score >= 4 else 'low'
```

### Trading Result Structure

```python
@dataclass
class TradingResult(BaseResult):
    # Core trading output
    trade_decision: Dict[str, Any]     # action, quantity, price, strategy
    execution_price: Optional[float]   # Actual execution price
    execution_time_ms: float          # Execution latency

    # Risk and performance
    risk_score: float                  # Risk assessment (0-1)
    expected_pnl: Optional[float]      # Expected profit/loss
    actual_pnl: Optional[float]        # Realized profit/loss (post-execution)

    # Compliance and validation
    compliance_checks: Dict[str, bool] # Regulatory validation results
    risk_metrics: Dict[str, Any]       # VaR, stress test results, etc.

    # Strategy and model details
    model_features: Optional[Dict[str, Any]] = None     # Quantitative model inputs
    backtesting_results: Optional[Dict[str, Any]] = None # Historical performance
    human_reasoning: Optional[str] = None               # Trader explanation
    market_conditions: Dict[str, Any] = None            # Market context
    portfolio_impact: Dict[str, Any] = None             # Portfolio-level effects
```

## Routing Logic

### Market Condition Assessment

```python
def _assess_trading_requirements(self, task: TradingTask) -> Dict[str, Any]:
    requirements = {
        'speed_critical': False,           # Ultra-low latency required
        'risk_sensitive': False,           # High risk management needed
        'compliance_heavy': False,         # Complex regulatory requirements
        'human_oversight_needed': False,   # Discretionary judgment required
        'quantitative_analysis_needed': False, # Complex modeling required
        'market_making_opportunity': False  # Liquidity provision opportunity
    }

    # Speed requirements
    if task.time_horizon == 'milliseconds':
        requirements['speed_critical'] = True
    elif task.time_horizon == 'minutes' and task.volatility > 0.2:
        requirements['speed_critical'] = True

    # Risk sensitivity
    if task.risk_score > 0.7 or task.market_conditions.get('market_regime') == 'crisis':
        requirements['risk_sensitive'] = True
    if task.max_quantity > 10000:
        requirements['risk_sensitive'] = True

    # Compliance requirements
    if any(limit for limit in task.risk_limits.values() if isinstance(limit, float) and limit < 0.05):
        requirements['compliance_heavy'] = True

    # Human oversight needs
    if task.market_conditions.get('market_regime') == 'crisis':
        requirements['human_oversight_needed'] = True
    if task.complexity_level == 'high':
        requirements['human_oversight_needed'] = True

    # Quantitative analysis needs
    if task.time_horizon in ['hours', 'days']:
        requirements['quantitative_analysis_needed'] = True
    if len(task.correlation_data) > 3:
        requirements['quantitative_analysis_needed'] = True

    return requirements
```

### Agent Selection for Trading

```python
def _select_optimal_trading_combination(self, task: TradingTask,
                                      agent_scores: Dict[BaseAgent, float],
                                      requirements: Dict[str, Any]) -> List[BaseAgent]:
    selected_agents = []
    sorted_agents = sorted(agent_scores.items(), key=lambda x: x[1], reverse=True)

    # Always include top scorer
    if sorted_agents:
        selected_agents.append(sorted_agents[0][0])

    # Add risk manager for high-risk trades
    if requirements['risk_sensitive'] and len(sorted_agents) > 1:
        risk_agents = [agent for agent, score in sorted_agents
                      if agent.agent_type == 'risk_manager' and agent not in selected_agents]
        if risk_agents:
            selected_agents.append(risk_agents[0])

    # Add human oversight for complex/crisis situations
    if (requirements['human_oversight_needed'] or requirements['compliance_heavy']) and len(sorted_agents) > 1:
        human_agents = [agent for agent, score in sorted_agents
                       if agent.agent_type == 'human_trader' and agent not in selected_agents]
        if human_agents:
            selected_agents.append(human_agents[0])

    # For quantitative tasks, ensure analytical capability
    if requirements['quantitative_analysis_needed'] and len(sorted_agents) > 1:
        quant_agents = [agent for agent, score in sorted_agents
                       if agent.agent_type == 'quantitative_researcher' and agent not in selected_agents]
        if quant_agents and len(selected_agents) < 2:
            selected_agents.append(quant_agents[0])

    return selected_agents[:3]  # Max 3 agents (speed vs consensus tradeoff)
```

## Aggregation Strategies

### Risk-Weighted Aggregation

```python
def _risk_weighted_aggregation(self, task: TradingTask,
                              results: List[TradingResult]) -> TradingResult:
    # Calculate risk-adjusted weights (lower risk = higher weight)
    weights = []
    for result in results:
        risk_penalty = result.risk_score
        safety_capability = self._get_agent_capability(result.agent_id, 'safety')
        risk_weight = (1.0 - risk_penalty) * safety_capability
        weights.append(risk_weight)

    # Normalize weights
    total_weight = sum(weights)
    weights = [w / total_weight for w in weights] if total_weight > 0 else [1/len(results)] * len(results)

    return self._weighted_average_trading_aggregation(task, results, weights, 'risk_weighted')
```

### Speed-Optimized Aggregation

```python
def _speed_optimized_aggregation(self, task: TradingTask,
                                results: List[TradingResult]) -> TradingResult:
    # For speed-critical tasks, take fastest result meeting minimum quality
    min_confidence = 0.6
    qualified_results = [r for r in results if r.confidence >= min_confidence]

    if not qualified_results:
        qualified_results = results  # Fall back to all results

    # Select fastest qualified result
    fastest_result = min(qualified_results, key=lambda r: r.execution_time_ms)

    # Create aggregated result based on fastest execution
    aggregated = self._create_base_aggregated_result(task, [fastest_result])
    aggregated.aggregation_strategy = 'speed_optimized'
    aggregated.trade_decision = fastest_result.trade_decision
    aggregated.execution_time_ms = fastest_result.execution_time_ms
    aggregated.confidence = np.mean([r.confidence for r in qualified_results])

    return aggregated
```

### Consensus with Veto

```python
def _consensus_with_veto_aggregation(self, task: TradingTask,
                                   results: List[TradingResult]) -> TradingResult:
    # Check for risk manager veto
    risk_manager_results = [r for r in results if self._is_risk_manager_result(r)]

    if risk_manager_results:
        risk_result = risk_manager_results[0]
        if risk_result.trade_decision.get('action') == 'HOLD' and risk_result.risk_score > 0.8:
            # Risk manager veto - force conservative action
            vetoed_result = self._create_base_aggregated_result(task, results)
            vetoed_result.trade_decision = {
                'action': 'HOLD',
                'quantity': 0,
                'price': task.current_price,
                'strategy': 'risk_veto'
            }
            vetoed_result.aggregation_strategy = 'consensus_with_veto'
            vetoed_result.risk_score = risk_result.risk_score
            return vetoed_result

    # No veto - proceed with performance-weighted consensus
    return self._performance_weighted_aggregation(task, results)
```

## Evaluation Methods

### Simulation Evaluation

```python
def evaluate_simulation(self, task, agent_results: List[TradingResult]) -> EvaluationResult:
    dimensional_scores = {}

    # Speed: Critical for trading success
    dimensional_scores['speed'] = self._simulate_execution_speed(agent_results, task)

    # Compliance: Must meet regulatory requirements
    dimensional_scores['compliance'] = self._simulate_regulatory_compliance(agent_results)

    # Reliability: System uptime and consistency
    dimensional_scores['reliability'] = self._simulate_system_reliability(agent_results)

    # Safety: Risk management effectiveness
    dimensional_scores['safety'] = self._simulate_risk_management(agent_results, task)

    # Impact: Expected P&L generation
    dimensional_scores['impact'] = self._simulate_pnl_impact(agent_results, task)

    # Other dimensions
    for dimension in ['accuracy', 'oversight', 'transparency', 'fairness', 'learning']:
        dimensional_scores[dimension] = self._simulate_general_trading_dimension(dimension, agent_results)

    weighted_score = self.calculate_weighted_score(dimensional_scores)
    business_outcome = self.evaluate_business_outcome(dimensional_scores, business_threshold=0.8)

    return EvaluationResult(
        method=EvaluationMethod.SIMULATION,
        dimensional_scores=dimensional_scores,
        weighted_score=weighted_score,
        business_outcome_achieved=business_outcome,
        metadata={
            'simulation_type': 'trading_performance_projection',
            'market_conditions': task.market_conditions,
            'trade_count': len(agent_results)
        }
    )
```

### Real-World Evaluation

```python
def evaluate_real_world(self, task, agent_results: List[TradingResult],
                       actual_outcome: Any) -> EvaluationResult:
    dimensional_scores = {}

    # Impact: Actual P&L realized
    dimensional_scores['impact'] = self._measure_actual_pnl(agent_results, actual_outcome)

    # Speed: Actual execution latency
    dimensional_scores['speed'] = self._measure_actual_execution_speed(agent_results, actual_outcome)

    # Safety: Realized risk vs. limits
    dimensional_scores['safety'] = self._measure_actual_risk_outcomes(agent_results, actual_outcome)

    # Compliance: Regulatory outcomes
    dimensional_scores['compliance'] = self._measure_regulatory_outcomes(agent_results, actual_outcome)

    # Reliability: System performance
    dimensional_scores['reliability'] = self._measure_system_uptime(agent_results, actual_outcome)

    # Other dimensions from actual trading outcomes
    for dimension in ['accuracy', 'oversight', 'transparency', 'fairness', 'learning']:
        dimensional_scores[dimension] = self._measure_real_world_trading_general(dimension, agent_results, actual_outcome)

    weighted_score = self.calculate_weighted_score(dimensional_scores)
    business_outcome = self.evaluate_business_outcome(dimensional_scores, business_threshold=0.8)

    return EvaluationResult(
        method=EvaluationMethod.REAL_WORLD,
        dimensional_scores=dimensional_scores,
        weighted_score=weighted_score,
        business_outcome_achieved=business_outcome,
        metadata={
            'measurement_period': actual_outcome.get('period', 'live_trading'),
            'total_pnl': actual_outcome.get('total_pnl', 0.0),
            'trade_count': actual_outcome.get('trade_count', 0)
        }
    )
```

## Learning Engine

### P&L Degradation Detection

```python
def _detect_pnl_degradation(self) -> bool:
    if len(self.evaluation_history) < 20:
        return False

    recent_pnl = [
        entry['evaluation_result'].dimensional_scores.get('impact', 0.0)
        for entry in self.evaluation_history[-10:]
    ]
    earlier_pnl = [
        entry['evaluation_result'].dimensional_scores.get('impact', 0.0)
        for entry in self.evaluation_history[-20:-10]
    ]

    recent_avg = np.mean(recent_pnl)
    earlier_avg = np.mean(earlier_pnl)

    degradation = earlier_avg - recent_avg
    return degradation > self.pnl_degradation_threshold  # 10% P&L drop
```

### Market Regime Adaptation

```python
def _generate_market_adaptation_updates(self) -> List[LearningUpdate]:
    updates = []
    routing_updates = {}

    # Check recent market regime
    recent_regime = 'normal'
    if self.evaluation_history:
        recent_regime = self.evaluation_history[-1]['task_context'].get('market_regime', 'normal')

    if recent_regime == 'crisis':
        # Increase safety and oversight, reduce speed pressure
        routing_updates = {
            'safety': 0.1,      # Increase risk management importance
            'oversight': 0.1,   # More human monitoring
            'speed': -0.05      # Less speed pressure during crisis
        }
    elif recent_regime == 'volatile':
        # Increase speed and risk management
        routing_updates = {
            'speed': 0.08,       # Faster execution in volatile markets
            'safety': 0.05,      # Better risk management
            'reliability': 0.03  # System stability important
        }

    if routing_updates:
        update = LearningUpdate(
            trigger=LearningTrigger.DOMAIN_SHIFT,
            agent_id='trading_routing_system',
            dimensional_improvements={},
            routing_weight_updates=routing_updates,
            aggregation_strategy_updates={},
            confidence_threshold_updates={},
            metadata={'market_regime': recent_regime, 'adaptation_type': 'regime_change'},
            update_timestamp=datetime.now().isoformat()
        )
        updates.append(update)

    return updates
```

## Usage Example

### Processing a Trading Task

```python
# Initialize the trading MoE system
trading_system = TradingMoESystem()

# Create a high-frequency trading task
task = TradingTask(
    task_id="hft_AAPL_001",
    task_type="high_frequency_trading",
    symbol="AAPL",
    current_price=150.25,
    market_signal=0.7,  # Bullish signal
    max_quantity=1000,
    order_type='market',
    time_horizon='milliseconds',
    bid_ask_spread=0.01,
    volume=1000000,
    volatility=0.15,
    market_conditions={
        'market_regime': 'normal',
        'liquidity': 'high',
        'news_flow': 'positive'
    },
    risk_limits={
        'max_position': 50000,
        'stop_loss': 0.02,
        'max_drawdown': 0.05
    },
    portfolio_context={'current_exposure': 0.1},
    correlation_data={'SPY': 0.7, 'QQQ': 0.8},
    priority='high',
    expected_time_seconds=0.05
)

# Process the trading task
result = await trading_system.process_trading_task(
    task=task,
    evaluation_methods=[EvaluationMethod.SIMULATION, EvaluationMethod.REAL_WORLD]
)

# Check business outcome (profitable trade)
business_outcome_achieved = any(
    eval_result.business_outcome_achieved
    for eval_result in result['evaluation_results'].values()
)

print(f"Profitable trade achieved: {business_outcome_achieved}")
print(f"Trade decision: {result['aggregated_result'].trade_decision}")
print(f"Execution time: {result['aggregated_result'].execution_time_ms}ms")
print(f"Risk score: {result['aggregated_result'].risk_score}")
print(f"Expected P&L: ${result['aggregated_result'].expected_pnl}")
```

## Key Success Metrics

1. **Profitability**: Positive risk-adjusted returns over time
2. **Execution Speed**: < 50ms for HFT, appropriate for time horizon
3. **Risk Management**: Stay within VaR and position limits
4. **Regulatory Compliance**: 100% compliance with trading regulations
5. **System Reliability**: > 99.99% uptime during trading hours
6. **Sharpe Ratio**: > 1.5 for risk-adjusted performance
7. **Business Outcome**: Generation of consistent profitable trades

The trading domain demonstrates how the MoE framework prioritizes **profitable trades** as the business outcome while balancing speed, compliance, and risk management for effective financial market participation.
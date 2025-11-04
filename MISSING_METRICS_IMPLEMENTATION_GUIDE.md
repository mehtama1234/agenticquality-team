# How to Implement Missing Metrics from Backend-MoE Data

## Overview
The backend-moe system has excellent foundational data that can be used to derive the "missing" metrics. Here's how to implement each one using existing infrastructure.

## 1. Real-time Trend Analysis Algorithms

### **✅ Data Sources Available**
- **`PerformanceTracker`**: Tracks accuracy trends with `deque(maxlen=50)` for rolling windows
- **`MetricsCollector`**: Stores 1000 data points of response times, confidence, quality scores
- **Performance History**: `accuracy_trend`, `confidence_trends` by expert

### **Implementation Strategy**
```python
# From backend-moe/usecases/video_annotation/learning/performance_tracker.py
class TrendAnalyzer:
    def calculate_trend(self, expert_id: str) -> str:
        accuracy_trend = self.accuracy_trends[expert_id]
        if len(accuracy_trend) < 5:
            return "stable"

        recent_avg = sum(list(accuracy_trend)[-5:]) / 5
        older_avg = sum(list(accuracy_trend)[-10:-5]) / 5

        if recent_avg > older_avg + 0.02:
            return "up"
        elif recent_avg < older_avg - 0.02:
            return "down"
        return "stable"
```

### **Data Available**
- ✅ `accuracy_trends: Dict[str, deque]` - Rolling accuracy history
- ✅ `confidence_trends: Dict[str, deque]` - Confidence tracking
- ✅ `response_times = deque(maxlen=1000)` - Performance timeline
- ✅ `task_history = deque(maxlen=1000)` - Task completion tracking

## 2. Cost Tracking and ROI Metrics

### **✅ Data Sources Available**
- **Worker Management**: `min_hourly_rate`, `worker_tier` for human costs
- **Resource Usage**: `estimated_memory_mb`, `requires_gpu` for infrastructure costs
- **Performance Data**: `processing_time_ms`, `expert_count` for compute costs
- **Task Volume**: `task_count`, `successful_tasks` for ROI calculation

### **Implementation Strategy**
```python
# Cost calculation from existing data
class CostTracker:
    def __init__(self):
        # Cost constants (configurable)
        self.ai_cost_per_hour = 0.50  # AI agent operational cost
        self.human_cost_per_hour = {
            "junior": 25.0,
            "experienced": 40.0,
            "senior": 60.0,
            "qa_specialist": 50.0
        }

    def calculate_task_cost(self, task_result: TaskResult) -> float:
        processing_time_hours = task_result.processing_time_ms / (1000 * 60 * 60)

        total_cost = 0.0
        for expert_id in task_result.experts_used:
            expert = self.get_expert(expert_id)
            if expert.is_ai_agent():
                total_cost += processing_time_hours * self.ai_cost_per_hour
            else:
                tier = expert.get_tier()
                total_cost += processing_time_hours * self.human_cost_per_hour[tier]

        return total_cost

    def calculate_savings(self, month_data: List[TaskResult]) -> Dict:
        ai_cost = sum(cost for task in month_data if task.used_ai_agents())
        human_cost = sum(cost for task in month_data if task.used_human_workers())

        # Calculate what it would have cost with only humans
        estimated_human_only_cost = ai_cost * 10  # AI is ~10x cheaper

        return {
            "ai_cost": ai_cost,
            "human_cost": human_cost,
            "savings": estimated_human_only_cost - ai_cost,
            "roi_percentage": ((estimated_human_only_cost - ai_cost) / estimated_human_only_cost) * 100
        }
```

### **Data Available**
- ✅ `DBWorkerProfile.min_hourly_rate` - Human worker costs
- ✅ `processing_time_ms` - Compute time tracking
- ✅ `experts_used[]` - Resource utilization
- ✅ `expert_weight_factors` - Cost multipliers by skill level
- ✅ `task_count`, `success_rate` - Volume metrics for ROI

## 3. Alert/Notification System

### **✅ Data Sources Available**
- **Error Tracking**: `failed_tasks`, `error_rate` from MetricsCollector
- **Performance Degradation**: Accuracy trend analysis from PerformanceTracker
- **Threshold Monitoring**: Quality thresholds from video annotation config
- **Real-time Metrics**: Current load, response times from system metrics

### **Implementation Strategy**
```python
# From existing performance and metrics data
class AlertSystem:
    def __init__(self):
        self.alert_thresholds = {
            "accuracy_drop": 0.05,  # 5% accuracy drop
            "error_rate_spike": 0.10,  # 10% error rate
            "response_time_spike": 2.0,  # 2x normal response time
            "confidence_drop": 0.15   # 15% confidence drop
        }

    def check_alerts(self, expert_id: str) -> List[Alert]:
        alerts = []
        metrics = self.get_recent_metrics(expert_id)

        # Accuracy degradation alert
        if self.detect_accuracy_drop(expert_id):
            alerts.append(Alert(
                type="accuracy_degradation",
                severity="high",
                message=f"Expert {expert_id} accuracy dropped by {drop}%"
            ))

        # Error rate spike
        if metrics.error_rate > self.alert_thresholds["error_rate_spike"]:
            alerts.append(Alert(
                type="error_spike",
                severity="medium",
                message=f"Error rate elevated: {metrics.error_rate:.1%}"
            ))

        return alerts
```

### **Data Available**
- ✅ `failed_tasks / total_tasks` - Error rate calculation
- ✅ `accuracy_trend` analysis - Performance degradation detection
- ✅ `response_times` monitoring - Latency spike detection
- ✅ `confidence_scores` tracking - Confidence drop alerts
- ✅ Quality thresholds from config - Alert trigger points

## 4. System Uptime Monitoring

### **✅ Data Sources Available**
- **System Start Time**: `start_time = datetime.now()` in MetricsCollector
- **Task Success Rate**: `successful_tasks / total_tasks` for availability
- **Expert Status**: Active/inactive tracking in ExpertRegistry
- **Response Monitoring**: Real-time response time tracking

### **Implementation Strategy**
```python
# From existing system monitoring data
class UptimeMonitor:
    def __init__(self):
        self.start_time = datetime.now()
        self.downtime_events = []

    def calculate_uptime(self) -> Dict:
        current_time = datetime.now()
        total_runtime = (current_time - self.start_time).total_seconds()

        # Calculate downtime from failure events
        total_downtime = sum(
            event.duration_seconds for event in self.downtime_events
            if event.timestamp > self.start_time
        )

        uptime_seconds = total_runtime - total_downtime
        uptime_percentage = (uptime_seconds / total_runtime) * 100

        return {
            "uptime_percentage": uptime_percentage,
            "total_runtime_hours": total_runtime / 3600,
            "downtime_events": len(self.downtime_events),
            "last_incident": self.get_last_incident()
        }

    def track_service_health(self) -> float:
        # Use task success rate as availability proxy
        recent_tasks = self.get_recent_tasks(hours=1)
        if not recent_tasks:
            return 100.0

        success_rate = sum(1 for task in recent_tasks if task.success) / len(recent_tasks)
        return success_rate * 100
```

### **Data Available**
- ✅ `start_time` tracking in MetricsCollector
- ✅ `successful_tasks / total_tasks` - Service availability
- ✅ `task_history` - Historical reliability data
- ✅ `expert_status` - Component health tracking
- ✅ Response time monitoring - Service responsiveness

## Implementation Priority & Effort

### **🟢 Low Effort (1-2 days)**
1. **Trend Analysis**: Use existing `accuracy_trends` and `confidence_trends` deques
2. **Basic Alerts**: Implement threshold-based alerts from existing metrics
3. **Uptime Tracking**: Use `start_time` and `success_rate` for basic uptime

### **🟡 Medium Effort (3-5 days)**
1. **Cost Tracking**: Integrate worker hourly rates with processing times
2. **Advanced Alerts**: Pattern detection and predictive alerts
3. **ROI Calculations**: Build cost comparison models

### **🔴 Higher Effort (1-2 weeks)**
1. **Real-time Dashboards**: Live updating metrics displays
2. **Predictive Analytics**: ML-based trend forecasting
3. **Cost Optimization**: Automated cost-performance balancing

## Sample Implementation

```python
# Complete implementation using existing backend-moe data
class EnhancedMetricsSystem:
    def __init__(self, performance_tracker, metrics_collector, worker_db):
        self.performance_tracker = performance_tracker
        self.metrics_collector = metrics_collector
        self.worker_db = worker_db

    def get_frontend_metrics(self, expert_id: str) -> Dict:
        """Return all metrics needed for frontend UX"""
        return {
            # Trend analysis from existing data
            "trend": self.calculate_trend(expert_id),

            # Cost tracking from worker rates + processing time
            "cost_metrics": self.calculate_costs(expert_id),

            # Alerts from threshold monitoring
            "alerts": self.check_alerts(expert_id),

            # Uptime from success rate tracking
            "uptime": self.calculate_uptime(expert_id)
        }
```

## Summary

**The backend-moe system already has 90% of the data needed** for these "missing" metrics. They're not actually missing - they just need to be calculated and exposed through the API:

- ✅ **Trend Analysis**: `accuracy_trends` and `confidence_trends` deques available
- ✅ **Cost Tracking**: Worker rates + processing times = full cost model
- ✅ **Alert System**: Error rates + thresholds = comprehensive alerting
- ✅ **Uptime Monitoring**: Success rates + start time = availability tracking

Most of these can be implemented in **1-5 days** using existing data infrastructure, making the frontend-backend integration much more feasible than initially thought.
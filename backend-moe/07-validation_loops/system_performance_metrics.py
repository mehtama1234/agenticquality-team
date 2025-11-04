"""
📊 System Performance Metrics Framework - Shared Infrastructure

This is the SHARED system performance monitoring that all teams use.
Teams should not modify this - it provides standardized metrics for the entire platform.

For teams: Import and use this in your domain-specific validation loops.
"""

import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, asdict
from collections import defaultdict
import sqlite3
import statistics

@dataclass
class SystemMetric:
    """Single system performance metric"""
    metric_name: str
    value: float
    unit: str
    timestamp: datetime
    component: str
    domain: str = "unknown"
    metadata: Optional[Dict] = None

class SystemPerformanceMetrics:
    """
    SHARED system performance monitoring for all domains

    This provides standardized metrics tracking that all teams use.
    Each domain gets its own metrics namespace but uses shared infrastructure.
    """

    def __init__(self, db_path: str = "shared_system_metrics.db"):
        self.db_path = db_path
        self._init_database()
        self._load_shared_thresholds()

    def _init_database(self):
        """Set up shared database for all domain metrics"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Shared table for all domain metrics
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS system_metrics (
                metric_id INTEGER PRIMARY KEY AUTOINCREMENT,
                domain TEXT NOT NULL,
                metric_name TEXT NOT NULL,
                value REAL NOT NULL,
                unit TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                component TEXT NOT NULL,
                metadata TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                INDEX(domain, metric_name, timestamp)
            )
        """)

        # Shared performance thresholds
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS shared_performance_thresholds (
                threshold_id TEXT PRIMARY KEY,
                metric_name TEXT NOT NULL,
                warning_threshold REAL NOT NULL,
                critical_threshold REAL NOT NULL,
                threshold_type TEXT NOT NULL,  -- 'upper' or 'lower'
                applies_to_domains TEXT,       -- JSON array or 'all'
                description TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Cross-domain system health
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS system_health_snapshots (
                snapshot_id TEXT PRIMARY KEY,
                timestamp TEXT NOT NULL,
                overall_health_score REAL NOT NULL,
                domain_health_scores TEXT,  -- JSON
                active_alerts_count INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.commit()
        conn.close()
        self._setup_shared_thresholds()

    def _setup_shared_thresholds(self):
        """Set up thresholds that apply to all domains"""
        shared_thresholds = [
            # Infrastructure metrics (apply to all domains)
            ("system_cpu_usage_percent", 80, 95, "upper", "all", "System CPU usage"),
            ("system_memory_usage_percent", 85, 95, "upper", "all", "System memory usage"),
            ("system_disk_usage_percent", 90, 98, "upper", "all", "System disk usage"),
            ("api_response_time_ms", 2000, 5000, "upper", "all", "API response time"),
            ("database_connection_count", 80, 100, "upper", "all", "Active database connections"),

            # Quality metrics (apply to all domains)
            ("error_rate_percent", 5, 10, "upper", "all", "System error rate"),
            ("timeout_rate_percent", 2, 5, "upper", "all", "Request timeout rate"),
        ]

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        for metric_name, warning, critical, threshold_type, domains, description in shared_thresholds:
            threshold_id = f"shared_{metric_name}"
            cursor.execute("""
                INSERT OR REPLACE INTO shared_performance_thresholds
                (threshold_id, metric_name, warning_threshold, critical_threshold,
                 threshold_type, applies_to_domains, description)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (threshold_id, metric_name, warning, critical, threshold_type, domains, description))

        conn.commit()
        conn.close()

    def _load_shared_thresholds(self):
        """Load shared performance thresholds"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM shared_performance_thresholds")
        self.shared_thresholds = {}

        for row in cursor.fetchall():
            metric_name = row[1]
            self.shared_thresholds[metric_name] = {
                "warning": row[2],
                "critical": row[3],
                "type": row[4],
                "domains": row[5],
                "description": row[6]
            }

        conn.close()

    def record_metric(self, metric: SystemMetric):
        """Record a metric from any domain"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO system_metrics
            (domain, metric_name, value, unit, timestamp, component, metadata)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            metric.domain,
            metric.metric_name,
            metric.value,
            metric.unit,
            metric.timestamp.isoformat(),
            metric.component,
            json.dumps(metric.metadata) if metric.metadata else None
        ))

        conn.commit()
        conn.close()

    def get_cross_domain_health_score(self, hours_back: int = 24) -> Dict:
        """Get health score across all domains"""
        cutoff_time = datetime.now() - timedelta(hours=hours_back)

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Get metrics by domain
        cursor.execute("""
            SELECT domain, metric_name, AVG(value) as avg_value, COUNT(*) as metric_count
            FROM system_metrics
            WHERE timestamp >= ?
            GROUP BY domain, metric_name
        """, (cutoff_time.isoformat(),))

        domain_metrics = defaultdict(dict)
        for domain, metric_name, avg_value, count in cursor.fetchall():
            domain_metrics[domain][metric_name] = {
                "value": avg_value,
                "count": count
            }

        conn.close()

        # Calculate health scores per domain
        domain_health_scores = {}
        overall_scores = []

        for domain, metrics in domain_metrics.items():
            domain_score = self._calculate_domain_health_score(domain, metrics)
            domain_health_scores[domain] = domain_score
            overall_scores.append(domain_score["score"])

        overall_health = statistics.mean(overall_scores) if overall_scores else 0

        return {
            "overall_health_score": round(overall_health, 2),
            "domain_health_scores": domain_health_scores,
            "analysis_period_hours": hours_back,
            "domains_analyzed": len(domain_health_scores)
        }

    def _calculate_domain_health_score(self, domain: str, metrics: Dict) -> Dict:
        """Calculate health score for a specific domain"""
        scores = []

        # Standard metrics that should exist for all domains
        standard_metrics = ["error_rate_percent", "api_response_time_ms"]

        for metric_name, data in metrics.items():
            if metric_name in self.shared_thresholds:
                score = self._calculate_metric_health_score(metric_name, data["value"])
                scores.append(score)

        domain_score = statistics.mean(scores) if scores else 50

        # Determine status
        if domain_score >= 90:
            status = "excellent"
        elif domain_score >= 80:
            status = "good"
        elif domain_score >= 70:
            status = "fair"
        elif domain_score >= 60:
            status = "poor"
        else:
            status = "critical"

        return {
            "domain": domain,
            "score": round(domain_score, 2),
            "status": status,
            "metrics_analyzed": len(metrics),
            "metric_scores": {name: self._calculate_metric_health_score(name, data["value"])
                           for name, data in metrics.items()
                           if name in self.shared_thresholds}
        }

    def _calculate_metric_health_score(self, metric_name: str, value: float) -> float:
        """Calculate health score for a specific metric"""
        if metric_name not in self.shared_thresholds:
            return 50

        threshold_config = self.shared_thresholds[metric_name]
        warning_threshold = threshold_config["warning"]
        critical_threshold = threshold_config["critical"]
        threshold_type = threshold_config["type"]

        if threshold_type == "upper":
            if value <= warning_threshold * 0.5:
                return 100
            elif value <= warning_threshold:
                return 85
            elif value <= critical_threshold:
                return 60
            else:
                return 20
        else:
            if value >= warning_threshold * 1.2:
                return 100
            elif value >= warning_threshold:
                return 85
            elif value >= critical_threshold:
                return 60
            else:
                return 20

    def get_domain_metrics(self, domain: str, hours_back: int = 24) -> Dict:
        """Get metrics for a specific domain"""
        cutoff_time = datetime.now() - timedelta(hours=hours_back)

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute("""
            SELECT metric_name, AVG(value) as avg_value, COUNT(*) as count,
                   MIN(value) as min_value, MAX(value) as max_value
            FROM system_metrics
            WHERE domain = ? AND timestamp >= ?
            GROUP BY metric_name
        """, (domain, cutoff_time.isoformat()))

        metrics = {}
        for row in cursor.fetchall():
            metrics[row[0]] = {
                "average": row[1],
                "count": row[2],
                "minimum": row[3],
                "maximum": row[4]
            }

        conn.close()
        return metrics

    def get_system_wide_alerts(self) -> List[Dict]:
        """Get alerts that affect the entire system"""
        health_data = self.get_cross_domain_health_score()
        alerts = []

        # System-wide health alerts
        if health_data["overall_health_score"] < 70:
            alerts.append({
                "type": "system_health",
                "severity": "high" if health_data["overall_health_score"] < 50 else "medium",
                "message": f"Overall system health is {health_data['overall_health_score']}%",
                "affected_domains": list(health_data["domain_health_scores"].keys())
            })

        # Domain-specific alerts
        for domain, domain_health in health_data["domain_health_scores"].items():
            if domain_health["status"] in ["poor", "critical"]:
                alerts.append({
                    "type": "domain_health",
                    "severity": "high" if domain_health["status"] == "critical" else "medium",
                    "message": f"Domain {domain} health is {domain_health['status']} ({domain_health['score']}%)",
                    "affected_domains": [domain]
                })

        return alerts

def create_shared_metrics_example():
    """Example of how domains should use the shared metrics system"""
    metrics = SystemPerformanceMetrics()

    # Example: Security video domain recording metrics
    metrics.record_metric(SystemMetric(
        domain="security-video",
        metric_name="api_response_time_ms",
        value=1200,
        unit="milliseconds",
        timestamp=datetime.now(),
        component="video_processor"
    ))

    # Example: Medical domain recording metrics
    metrics.record_metric(SystemMetric(
        domain="medical",
        metric_name="error_rate_percent",
        value=2.1,
        unit="percent",
        timestamp=datetime.now(),
        component="medical_analyzer"
    ))

    # Get cross-domain health
    health = metrics.get_cross_domain_health_score()
    print(f"Overall System Health: {health['overall_health_score']}%")
    for domain, domain_health in health['domain_health_scores'].items():
        print(f"  {domain}: {domain_health['score']}% ({domain_health['status']})")

if __name__ == "__main__":
    create_shared_metrics_example()
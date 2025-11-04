# Team Use Case Deployment Guide

## 🎯 Overview

This guide provides comprehensive deployment instructions for team use cases, including CI/CD setup, environment configuration, and production readiness.

## 📁 Quick Start

### For Individual Use Case Deployment

```bash
# 1. Navigate to your use case
cd use-cases/your-domain/

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.template .env
vim .env  # Update with your settings

# 4. Run tests
python -m pytest tests/ -v

# 5. Deploy to staging
./scripts/deploy-staging.sh

# 6. Deploy to production (after approval)
./scripts/deploy-production.sh
```

### For Team CI/CD Setup

```bash
# 1. Set up team deployment infrastructure
./scripts/setup-team-cicd.sh

# 2. Configure shared resources
./scripts/configure-shared-infrastructure.sh

# 3. Enable monitoring and alerts
./scripts/setup-monitoring.sh
```

## 🔧 Environment Configuration

### Required Environment Variables

Create a `.env` file in your use case directory:

```bash
# Domain Configuration
DOMAIN_NAME=your-domain
DOMAIN_STAKES=high
TEAM_LEAD=your-name
TEAM_CONTACT=your-email@company.com

# Quality Thresholds
MIN_CONFIDENCE=0.95
HUMAN_REVIEW_THRESHOLD=0.85
QUALITY_DIMENSIONS_WEIGHTS='{"accuracy":0.4,"completeness":0.3,"consistency":0.3}'

# Performance Targets
TARGET_LATENCY_SECONDS=120
TARGET_THROUGHPUT_PER_HOUR=100
TIMEOUT_SECONDS=600

# Backend MoE Integration
BACKEND_MOE_API_URL=https://api.backend-moe.company.com
BACKEND_MOE_API_KEY=your-api-key
USE_SHARED_MEMORY=true
USE_SHARED_QUALITY_SYSTEM=true

# Database Configuration
DATABASE_URL=postgresql://user:pass@host:5432/dbname
DB_TABLE_PREFIX=your_domain
USE_DOMAIN_SPECIFIC_DB=false

# Monitoring and Logging
LOG_LEVEL=INFO
ENABLE_METRICS=true
ENABLE_TRACING=true
SENTRY_DSN=your-sentry-dsn

# Development/Production Settings
ENVIRONMENT=production
DEBUG_MODE=false
MOCK_EXTERNAL_SERVICES=false

# Security Settings
SECRET_KEY=your-secret-key
JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-encryption-key

# Domain-Specific Settings (Security Video Example)
SUPPORTED_VIDEO_FORMATS=mp4,avi,mov,mkv
MAX_VIDEO_DURATION_MINUTES=60
MAX_FILE_SIZE_GB=5
PRIVACY_PROTECTION=true
```

### Environment Templates

Each use case should include environment templates:

```bash
# .env.template - Template with placeholder values
# .env.development - Development environment defaults
# .env.staging - Staging environment defaults
# .env.production - Production environment template (no secrets)
```

## 🚀 Deployment Scripts

### Core Deployment Scripts

Create these scripts in `use-cases/scripts/`:

#### 1. Domain Deployment Script (`deploy-domain.sh`)

```bash
#!/bin/bash
set -e

DOMAIN_NAME=$1
ENVIRONMENT=${2:-staging}

if [ -z "$DOMAIN_NAME" ]; then
    echo "Usage: $0 <domain-name> [environment]"
    exit 1
fi

echo "🚀 Deploying $DOMAIN_NAME to $ENVIRONMENT..."

# 1. Validate configuration
cd use-cases/$DOMAIN_NAME
python scripts/validate-config.py

# 2. Run tests
python -m pytest tests/ -v --cov=. --cov-report=term-missing

# 3. Build deployment package
python scripts/build-package.py

# 4. Deploy to environment
if [ "$ENVIRONMENT" = "production" ]; then
    python scripts/deploy-production.py
else
    python scripts/deploy-staging.py
fi

echo "✅ $DOMAIN_NAME deployed successfully to $ENVIRONMENT"
```

#### 2. Team CI/CD Setup (`setup-team-cicd.sh`)

```bash
#!/bin/bash
set -e

echo "🔧 Setting up team CI/CD infrastructure..."

# 1. Install dependencies
pip install -r requirements-cicd.txt

# 2. Configure GitHub Actions / GitLab CI
mkdir -p .github/workflows
cp scripts/templates/ci-template.yml .github/workflows/team-deployment.yml

# 3. Set up Docker containers
docker-compose -f docker-compose.cicd.yml up -d

# 4. Configure monitoring
kubectl apply -f k8s/monitoring/

# 5. Set up shared databases
python scripts/setup-shared-infrastructure.py

echo "✅ Team CI/CD infrastructure ready"
```

#### 3. Integration Test Script (`test-integration.sh`)

```bash
#!/bin/bash
set -e

DOMAIN_NAME=$1

if [ -z "$DOMAIN_NAME" ]; then
    echo "Usage: $0 <domain-name>"
    exit 1
fi

echo "🧪 Running integration tests for $DOMAIN_NAME..."

cd use-cases/$DOMAIN_NAME

# 1. Start test environment
docker-compose -f docker-compose.test.yml up -d

# 2. Wait for services to be ready
python scripts/wait-for-services.py

# 3. Run integration tests
python -m pytest tests/test_integration.py -v

# 4. Test against shared system
python tests/test_backend_moe_integration.py

# 5. Clean up test environment
docker-compose -f docker-compose.test.yml down

echo "✅ Integration tests passed for $DOMAIN_NAME"
```

## 🐳 Docker Configuration

### Domain Dockerfile Template

Create `Dockerfile` in each use case:

```dockerfile
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create non-root user
RUN groupadd -r appuser && useradd -r -g appuser appuser
RUN chown -R appuser:appuser /app
USER appuser

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python scripts/health-check.py

# Expose port
EXPOSE 8000

# Start application
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Docker Compose for Development

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  domain-service:
    build: .
    ports:
      - "8000:8000"
    environment:
      - ENVIRONMENT=development
      - DATABASE_URL=postgresql://postgres:password@db:5432/domain_db
    depends_on:
      - db
      - redis
    volumes:
      - ./logs:/app/logs
    restart: unless-stopped

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: domain_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./scripts/init-db.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend-moe-mock:
    image: mockserver/mockserver:latest
    ports:
      - "1080:1080"
    environment:
      MOCKSERVER_INITIALIZATION_JSON_PATH: /config/backend-moe-mock.json
    volumes:
      - ./scripts/mocks:/config

volumes:
  postgres_data:
  redis_data:
```

## ☸️ Kubernetes Deployment

### Kubernetes Manifests Template

Create `k8s/deployment.yml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {DOMAIN_NAME}-service
  namespace: backend-moe
  labels:
    app: {DOMAIN_NAME}
    component: domain-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: {DOMAIN_NAME}
  template:
    metadata:
      labels:
        app: {DOMAIN_NAME}
    spec:
      containers:
      - name: {DOMAIN_NAME}-service
        image: your-registry/{DOMAIN_NAME}:latest
        ports:
        - containerPort: 8000
        env:
        - name: ENVIRONMENT
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: {DOMAIN_NAME}-secrets
              key: database-url
        - name: BACKEND_MOE_API_KEY
          valueFrom:
            secretKeyRef:
              name: backend-moe-secrets
              key: api-key
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5

---
apiVersion: v1
kind: Service
metadata:
  name: {DOMAIN_NAME}-service
  namespace: backend-moe
spec:
  selector:
    app: {DOMAIN_NAME}
  ports:
  - port: 80
    targetPort: 8000
  type: ClusterIP

---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {DOMAIN_NAME}-ingress
  namespace: backend-moe
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
  - hosts:
    - {DOMAIN_NAME}.api.company.com
    secretName: {DOMAIN_NAME}-tls
  rules:
  - host: {DOMAIN_NAME}.api.company.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: {DOMAIN_NAME}-service
            port:
              number: 80
```

## 📊 Monitoring and Observability

### Monitoring Setup

Create `scripts/setup-monitoring.py`:

```python
#!/usr/bin/env python3
"""
Set up monitoring and observability for team use cases.
"""

import os
import yaml
from pathlib import Path

def setup_prometheus_monitoring(domain_name: str):
    """Set up Prometheus monitoring for domain."""

    # Create Prometheus configuration
    prometheus_config = {
        'global': {
            'scrape_interval': '15s',
            'evaluation_interval': '15s'
        },
        'rule_files': [
            f'rules/{domain_name}-alerts.yml'
        ],
        'scrape_configs': [
            {
                'job_name': f'{domain_name}-service',
                'static_configs': [
                    {'targets': [f'{domain_name}-service:8000']}
                ],
                'metrics_path': '/metrics',
                'scrape_interval': '10s'
            }
        ]
    }

    # Write configuration
    config_path = Path(f'monitoring/{domain_name}-prometheus.yml')
    config_path.parent.mkdir(exist_ok=True)

    with open(config_path, 'w') as f:
        yaml.dump(prometheus_config, f)

    print(f"✅ Prometheus configuration created for {domain_name}")

def setup_grafana_dashboard(domain_name: str):
    """Set up Grafana dashboard for domain."""

    dashboard_config = {
        'dashboard': {
            'id': None,
            'title': f'{domain_name.title()} Domain Metrics',
            'tags': ['backend-moe', domain_name],
            'timezone': 'browser',
            'panels': [
                {
                    'id': 1,
                    'title': 'Request Rate',
                    'type': 'graph',
                    'targets': [
                        {
                            'expr': f'rate(http_requests_total{{job="{domain_name}-service"}}[5m])',
                            'legendFormat': 'Requests/sec'
                        }
                    ]
                },
                {
                    'id': 2,
                    'title': 'Response Time',
                    'type': 'graph',
                    'targets': [
                        {
                            'expr': f'histogram_quantile(0.95, rate(http_request_duration_seconds_bucket{{job="{domain_name}-service"}}[5m]))',
                            'legendFormat': '95th percentile'
                        }
                    ]
                },
                {
                    'id': 3,
                    'title': 'Quality Scores',
                    'type': 'stat',
                    'targets': [
                        {
                            'expr': f'avg(quality_score{{domain="{domain_name}"}})',
                            'legendFormat': 'Average Quality Score'
                        }
                    ]
                }
            ]
        }
    }

    dashboard_path = Path(f'monitoring/grafana-{domain_name}-dashboard.json')
    dashboard_path.parent.mkdir(exist_ok=True)

    with open(dashboard_path, 'w') as f:
        import json
        json.dump(dashboard_config, f, indent=2)

    print(f"✅ Grafana dashboard created for {domain_name}")

def setup_alerts(domain_name: str):
    """Set up alerting rules for domain."""

    alert_rules = {
        'groups': [
            {
                'name': f'{domain_name}-alerts',
                'rules': [
                    {
                        'alert': f'{domain_name.title()}HighErrorRate',
                        'expr': f'rate(http_requests_total{{job="{domain_name}-service",status=~"5.."}}[5m]) > 0.1',
                        'for': '5m',
                        'labels': {
                            'severity': 'warning',
                            'domain': domain_name
                        },
                        'annotations': {
                            'summary': f'{domain_name} has high error rate',
                            'description': f'{domain_name} error rate is above 10% for 5 minutes'
                        }
                    },
                    {
                        'alert': f'{domain_name.title()}LowQualityScore',
                        'expr': f'avg(quality_score{{domain="{domain_name}"}}) < 0.85',
                        'for': '10m',
                        'labels': {
                            'severity': 'warning',
                            'domain': domain_name
                        },
                        'annotations': {
                            'summary': f'{domain_name} quality score is low',
                            'description': f'{domain_name} average quality score is below 0.85'
                        }
                    }
                ]
            }
        ]
    }

    alerts_path = Path(f'monitoring/rules/{domain_name}-alerts.yml')
    alerts_path.parent.mkdir(exist_ok=True)

    with open(alerts_path, 'w') as f:
        yaml.dump(alert_rules, f)

    print(f"✅ Alert rules created for {domain_name}")

if __name__ == "__main__":
    import sys

    if len(sys.argv) != 2:
        print("Usage: python setup-monitoring.py <domain-name>")
        sys.exit(1)

    domain_name = sys.argv[1]

    print(f"🔧 Setting up monitoring for {domain_name}...")

    setup_prometheus_monitoring(domain_name)
    setup_grafana_dashboard(domain_name)
    setup_alerts(domain_name)

    print(f"✅ Monitoring setup complete for {domain_name}")
    print(f"📊 Dashboard available at: http://grafana.company.com/d/{domain_name}")
    print(f"🚨 Alerts configured in: monitoring/rules/{domain_name}-alerts.yml")
```

## 🔄 CI/CD Pipeline Configuration

### GitHub Actions Workflow

Create `.github/workflows/deploy-domain.yml`:

```yaml
name: Deploy Domain Use Case

on:
  push:
    branches: [main]
    paths:
      - 'use-cases/**'
  pull_request:
    branches: [main]
    paths:
      - 'use-cases/**'

jobs:
  detect-changes:
    runs-on: ubuntu-latest
    outputs:
      domains: ${{ steps.changes.outputs.domains }}
    steps:
      - uses: actions/checkout@v3
      - name: Detect changed domains
        id: changes
        run: |
          # Detect which domains have changes
          CHANGED_DOMAINS=$(git diff --name-only HEAD~1 | grep "^use-cases/" | cut -d/ -f2 | sort -u | jq -R -s -c 'split("\n")[:-1]')
          echo "domains=$CHANGED_DOMAINS" >> $GITHUB_OUTPUT

  test-and-deploy:
    needs: detect-changes
    runs-on: ubuntu-latest
    strategy:
      matrix:
        domain: ${{ fromJson(needs.detect-changes.outputs.domains) }}

    steps:
      - uses: actions/checkout@v3

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: |
          cd use-cases/${{ matrix.domain }}
          pip install -r requirements.txt
          pip install -r requirements-test.txt

      - name: Validate configuration
        run: |
          cd use-cases/${{ matrix.domain }}
          python scripts/validate-config.py

      - name: Run tests
        run: |
          cd use-cases/${{ matrix.domain }}
          python -m pytest tests/ -v --cov=. --cov-report=xml

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: use-cases/${{ matrix.domain }}/coverage.xml
          flags: ${{ matrix.domain }}

      - name: Build Docker image
        run: |
          cd use-cases/${{ matrix.domain }}
          docker build -t ${{ matrix.domain }}:${{ github.sha }} .

      - name: Run integration tests
        run: |
          cd use-cases/${{ matrix.domain }}
          ./scripts/test-integration.sh

      - name: Deploy to staging
        if: github.ref == 'refs/heads/main'
        run: |
          cd use-cases/${{ matrix.domain }}
          ./scripts/deploy-staging.sh
        env:
          STAGING_API_KEY: ${{ secrets.STAGING_API_KEY }}
          STAGING_DATABASE_URL: ${{ secrets.STAGING_DATABASE_URL }}

      - name: Run staging tests
        if: github.ref == 'refs/heads/main'
        run: |
          cd use-cases/${{ matrix.domain }}
          python tests/test_staging_deployment.py

      - name: Deploy to production
        if: github.ref == 'refs/heads/main' && github.event_name == 'push'
        run: |
          cd use-cases/${{ matrix.domain }}
          ./scripts/deploy-production.sh
        env:
          PRODUCTION_API_KEY: ${{ secrets.PRODUCTION_API_KEY }}
          PRODUCTION_DATABASE_URL: ${{ secrets.PRODUCTION_DATABASE_URL }}
          KUBECTL_CONFIG: ${{ secrets.KUBECTL_CONFIG }}

      - name: Notify deployment
        if: always()
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          channel: '#backend-moe-deployments'
          text: |
            Domain: ${{ matrix.domain }}
            Status: ${{ job.status }}
            Commit: ${{ github.sha }}
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
```

## 🚦 Production Readiness Checklist

### Pre-Deployment Checklist

Create `scripts/production-readiness-check.py`:

```python
#!/usr/bin/env python3
"""
Production readiness checker for domain use cases.
"""

import os
import sys
import requests
import subprocess
from pathlib import Path
from typing import List, Dict, Any

class ProductionReadinessChecker:
    def __init__(self, domain_name: str):
        self.domain_name = domain_name
        self.domain_path = Path(f"use-cases/{domain_name}")
        self.errors = []
        self.warnings = []

    def check_all(self) -> bool:
        """Run all production readiness checks."""
        print(f"🔍 Checking production readiness for {self.domain_name}...")

        self.check_configuration()
        self.check_dependencies()
        self.check_tests()
        self.check_security()
        self.check_performance()
        self.check_monitoring()
        self.check_documentation()

        self.print_results()
        return len(self.errors) == 0

    def check_configuration(self):
        """Check configuration completeness."""
        config_file = self.domain_path / "config.py"

        if not config_file.exists():
            self.errors.append("Missing config.py file")
            return

        # Check for template values
        with open(config_file) as f:
            content = f.read()

        if 'DOMAIN_NAME = "template"' in content:
            self.errors.append("DOMAIN_NAME still set to 'template'")

        if 'TEAM_LEAD = "team-lead-name"' in content:
            self.errors.append("TEAM_LEAD not updated from template")

        # Check environment file
        env_template = self.domain_path / ".env.template"
        if not env_template.exists():
            self.warnings.append("Missing .env.template file")

    def check_dependencies(self):
        """Check dependency management."""
        requirements_file = self.domain_path / "requirements.txt"

        if not requirements_file.exists():
            self.errors.append("Missing requirements.txt file")
            return

        # Check for security vulnerabilities
        try:
            result = subprocess.run(
                ["pip-audit", "-r", str(requirements_file)],
                capture_output=True,
                text=True
            )
            if result.returncode != 0:
                self.warnings.append("Security vulnerabilities found in dependencies")
        except FileNotFoundError:
            self.warnings.append("pip-audit not installed - cannot check for vulnerabilities")

    def check_tests(self):
        """Check test coverage and quality."""
        tests_dir = self.domain_path / "tests"

        if not tests_dir.exists():
            self.errors.append("Missing tests directory")
            return

        # Check for required test files
        required_tests = [
            "test_integration.py",
            "test_quality_standards.py"
        ]

        for test_file in required_tests:
            if not (tests_dir / test_file).exists():
                self.warnings.append(f"Missing {test_file}")

        # Run tests and check coverage
        try:
            result = subprocess.run(
                ["python", "-m", "pytest", "--cov=.", "--cov-report=term-missing"],
                cwd=self.domain_path,
                capture_output=True,
                text=True
            )

            if result.returncode != 0:
                self.errors.append("Tests are failing")
            elif "TOTAL" in result.stdout:
                # Extract coverage percentage
                lines = result.stdout.split('\n')
                for line in lines:
                    if "TOTAL" in line:
                        parts = line.split()
                        if len(parts) > 3:
                            coverage = int(parts[3].rstrip('%'))
                            if coverage < 80:
                                self.warnings.append(f"Test coverage {coverage}% below 80%")
                        break
        except Exception as e:
            self.warnings.append(f"Could not run test coverage: {e}")

    def check_security(self):
        """Check security configuration."""
        # Check for hardcoded secrets
        for py_file in self.domain_path.rglob("*.py"):
            with open(py_file) as f:
                content = f.read().lower()

            suspicious_patterns = [
                "password=", "secret=", "key=", "token=",
                "api_key=", "access_key="
            ]

            for pattern in suspicious_patterns:
                if pattern in content and not content.count(pattern + '"') and not content.count(pattern + "'"):
                    self.warnings.append(f"Potential hardcoded secret in {py_file}")

        # Check for proper secret management
        env_file = self.domain_path / ".env"
        if env_file.exists():
            self.warnings.append(".env file should not be committed to repository")

        # Check for HTTPS enforcement
        config_file = self.domain_path / "config.py"
        if config_file.exists():
            with open(config_file) as f:
                content = f.read()

            if "https" not in content.lower():
                self.warnings.append("HTTPS configuration not found")

    def check_performance(self):
        """Check performance configuration."""
        config_file = self.domain_path / "config.py"
        if not config_file.exists():
            return

        with open(config_file) as f:
            content = f.read()

        # Check for reasonable timeouts
        if "timeout_seconds" in content and "300" in content:
            self.warnings.append("Default timeout values may need adjustment for production")

        # Check for resource limits
        dockerfile = self.domain_path / "Dockerfile"
        if dockerfile.exists():
            with open(dockerfile) as f:
                docker_content = f.read()

            if "HEALTHCHECK" not in docker_content:
                self.warnings.append("Dockerfile missing health check")

    def check_monitoring(self):
        """Check monitoring and observability."""
        monitoring_dir = self.domain_path / "monitoring"

        if not monitoring_dir.exists():
            self.warnings.append("Missing monitoring configuration")
            return

        # Check for required monitoring files
        required_files = [
            "prometheus.yml",
            "alerts.yml"
        ]

        for file_name in required_files:
            if not (monitoring_dir / file_name).exists():
                self.warnings.append(f"Missing monitoring/{file_name}")

    def check_documentation(self):
        """Check documentation completeness."""
        readme = self.domain_path / "README.md"

        if not readme.exists():
            self.errors.append("Missing README.md file")
            return

        with open(readme) as f:
            content = f.read()

        required_sections = [
            "## 🎯 Domain Overview",
            "## 🔧 Domain Configuration",
            "## 🚀 Getting Started",
            "## 📊 Quality Standards"
        ]

        for section in required_sections:
            if section not in content:
                self.warnings.append(f"README missing section: {section}")

        # Check for template placeholders
        template_indicators = [
            "[Your Domain Name]",
            "[Describe your domain",
            "[Example task"
        ]

        for indicator in template_indicators:
            if indicator in content:
                self.errors.append("README contains template placeholders")
                break

    def print_results(self):
        """Print check results."""
        print(f"\n📋 Production Readiness Results for {self.domain_name}")
        print("=" * 60)

        if self.errors:
            print(f"\n❌ Errors ({len(self.errors)}):")
            for error in self.errors:
                print(f"   • {error}")

        if self.warnings:
            print(f"\n⚠️  Warnings ({len(self.warnings)}):")
            for warning in self.warnings:
                print(f"   • {warning}")

        if not self.errors and not self.warnings:
            print("\n✅ All checks passed! Domain is production ready.")
        elif not self.errors:
            print(f"\n✅ No critical errors. {len(self.warnings)} warnings to address.")
        else:
            print(f"\n❌ {len(self.errors)} critical errors must be fixed before production deployment.")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python production-readiness-check.py <domain-name>")
        sys.exit(1)

    domain_name = sys.argv[1]
    checker = ProductionReadinessChecker(domain_name)

    if checker.check_all():
        print(f"\n🚀 {domain_name} is ready for production deployment!")
        sys.exit(0)
    else:
        print(f"\n🛑 {domain_name} is not ready for production. Please fix errors and try again.")
        sys.exit(1)
```

## 📚 Team Deployment Best Practices

### 1. Gradual Rollout Strategy

- **Blue-Green Deployment**: Deploy to staging environment first
- **Canary Releases**: Start with 5% traffic, gradually increase
- **Feature Flags**: Enable/disable features without code changes

### 2. Quality Gates

- **Automated Testing**: 80%+ test coverage required
- **Integration Testing**: Must pass backend MoE integration tests
- **Performance Testing**: Must meet latency and throughput targets
- **Security Scanning**: No high-severity vulnerabilities

### 3. Monitoring and Alerting

- **Key Metrics**: Response time, error rate, quality scores
- **Business Metrics**: Throughput, client satisfaction, cost per task
- **Alerts**: Immediate notification for critical issues

### 4. Rollback Strategy

- **Automated Rollback**: Trigger on error rate > 5%
- **Manual Rollback**: Quick rollback commands available
- **Data Migration**: Reversible database changes only

---

## 🎯 Quick Commands Reference

```bash
# Deploy specific domain to staging
./scripts/deploy-domain.sh security-video staging

# Run production readiness check
python scripts/production-readiness-check.py security-video

# Set up monitoring for domain
python scripts/setup-monitoring.py security-video

# Test integration with backend MoE
./scripts/test-integration.sh security-video

# Check all domains health
./scripts/health-check-all-domains.sh

# View deployment logs
kubectl logs -f deployment/security-video-service -n backend-moe
```

**Next Steps**: Use this guide to deploy your team's use cases with confidence and reliability!
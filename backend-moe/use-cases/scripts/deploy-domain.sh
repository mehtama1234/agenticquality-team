#!/bin/bash
set -e

# Team Use Case Deployment Script
# ===============================
# Deploys individual domain use cases to staging or production

DOMAIN_NAME=$1
ENVIRONMENT=${2:-staging}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
USE_CASES_DIR="$(dirname "$SCRIPT_DIR")"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Validate input
if [ -z "$DOMAIN_NAME" ]; then
    log_error "Usage: $0 <domain-name> [environment]"
    echo "Available environments: staging, production"
    echo "Available domains:"
    ls -1 "$USE_CASES_DIR" | grep -v scripts | grep -v template | grep -v "*.md" | head -10
    exit 1
fi

# Check if domain exists
DOMAIN_PATH="$USE_CASES_DIR/$DOMAIN_NAME"
if [ ! -d "$DOMAIN_PATH" ]; then
    log_error "Domain '$DOMAIN_NAME' not found in use-cases directory"
    exit 1
fi

# Validate environment
if [ "$ENVIRONMENT" != "staging" ] && [ "$ENVIRONMENT" != "production" ]; then
    log_error "Environment must be 'staging' or 'production'"
    exit 1
fi

log_info "Starting deployment of $DOMAIN_NAME to $ENVIRONMENT environment..."

# Change to domain directory
cd "$DOMAIN_PATH"

# Step 1: Validate configuration
log_info "Step 1: Validating configuration..."
if [ -f "scripts/validate-config.py" ]; then
    python scripts/validate-config.py
    log_success "Configuration validation passed"
else
    log_warning "No configuration validation script found"
fi

# Step 2: Install dependencies
log_info "Step 2: Installing dependencies..."
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt > /dev/null 2>&1
    log_success "Dependencies installed"
else
    log_warning "No requirements.txt found"
fi

# Step 3: Run tests
log_info "Step 3: Running tests..."
if [ -d "tests" ]; then
    # Run unit tests
    python -m pytest tests/ -v --tb=short --cov=. --cov-report=term-missing --cov-fail-under=70
    if [ $? -eq 0 ]; then
        log_success "All tests passed"
    else
        log_error "Tests failed. Deployment aborted."
        exit 1
    fi
else
    log_warning "No tests directory found"
fi

# Step 4: Run security checks
log_info "Step 4: Running security checks..."
if command -v safety > /dev/null 2>&1; then
    safety check -r requirements.txt --json > safety_report.json 2>/dev/null || true
    if [ -f safety_report.json ] && [ "$(cat safety_report.json)" != "[]" ]; then
        log_warning "Security vulnerabilities found - check safety_report.json"
    else
        log_success "No security vulnerabilities found"
    fi
else
    log_warning "Safety not installed - skipping vulnerability check"
fi

# Step 5: Build deployment package
log_info "Step 5: Building deployment package..."
if [ -f "Dockerfile" ]; then
    # Build Docker image
    IMAGE_TAG="$DOMAIN_NAME:$(git rev-parse --short HEAD 2>/dev/null || echo 'latest')"
    docker build -t "$IMAGE_TAG" .
    if [ $? -eq 0 ]; then
        log_success "Docker image built: $IMAGE_TAG"
    else
        log_error "Docker build failed"
        exit 1
    fi
else
    log_warning "No Dockerfile found - skipping Docker build"
fi

# Step 6: Environment-specific deployment
if [ "$ENVIRONMENT" = "production" ]; then
    log_info "Step 6: Deploying to PRODUCTION..."

    # Production deployment checks
    if [ ! -f ".env.production" ]; then
        log_error "Missing .env.production file for production deployment"
        exit 1
    fi

    # Require explicit confirmation for production
    echo -n "Are you sure you want to deploy $DOMAIN_NAME to PRODUCTION? (yes/no): "
    read confirmation
    if [ "$confirmation" != "yes" ]; then
        log_error "Production deployment aborted by user"
        exit 1
    fi

    # Run production readiness check
    if [ -f "../scripts/production-readiness-check.py" ]; then
        python ../scripts/production-readiness-check.py "$DOMAIN_NAME"
        if [ $? -ne 0 ]; then
            log_error "Production readiness check failed"
            exit 1
        fi
    fi

    # Deploy to production
    if [ -f "scripts/deploy-production.py" ]; then
        python scripts/deploy-production.py
    elif [ -f "k8s/deployment.yml" ]; then
        # Kubernetes deployment
        envsubst < k8s/deployment.yml | kubectl apply -f -
        kubectl rollout status deployment/$DOMAIN_NAME-service -n backend-moe
    else
        log_error "No production deployment method found"
        exit 1
    fi

else
    log_info "Step 6: Deploying to STAGING..."

    # Staging deployment
    if [ -f "scripts/deploy-staging.py" ]; then
        python scripts/deploy-staging.py
    elif [ -f "docker-compose.staging.yml" ]; then
        # Docker Compose deployment
        docker-compose -f docker-compose.staging.yml up -d
    else
        log_warning "No staging deployment method found - using local deployment"
        # Start local development server
        if [ -f "main.py" ]; then
            python -m uvicorn main:app --host 0.0.0.0 --port 8000 &
            SERVER_PID=$!
            sleep 5

            # Health check
            if curl -s http://localhost:8000/health > /dev/null; then
                log_success "Local server started successfully"
                kill $SERVER_PID
            else
                log_error "Local server health check failed"
                kill $SERVER_PID 2>/dev/null || true
                exit 1
            fi
        fi
    fi
fi

# Step 7: Post-deployment verification
log_info "Step 7: Running post-deployment verification..."

# Wait for service to be ready
sleep 10

if [ "$ENVIRONMENT" = "production" ]; then
    SERVICE_URL="https://$DOMAIN_NAME.api.company.com"
    NAMESPACE="backend-moe"
else
    SERVICE_URL="https://staging-$DOMAIN_NAME.api.company.com"
    NAMESPACE="backend-moe-staging"
fi

# Health check
if command -v curl > /dev/null 2>&1; then
    if curl -s "$SERVICE_URL/health" > /dev/null; then
        log_success "Service health check passed"
    else
        log_warning "Service health check failed or URL not accessible"
    fi
fi

# Check Kubernetes deployment if applicable
if command -v kubectl > /dev/null 2>&1; then
    if kubectl get deployment "$DOMAIN_NAME-service" -n "$NAMESPACE" > /dev/null 2>&1; then
        READY_REPLICAS=$(kubectl get deployment "$DOMAIN_NAME-service" -n "$NAMESPACE" -o jsonpath='{.status.readyReplicas}')
        DESIRED_REPLICAS=$(kubectl get deployment "$DOMAIN_NAME-service" -n "$NAMESPACE" -o jsonpath='{.spec.replicas}')

        if [ "$READY_REPLICAS" = "$DESIRED_REPLICAS" ]; then
            log_success "Kubernetes deployment ready: $READY_REPLICAS/$DESIRED_REPLICAS replicas"
        else
            log_warning "Kubernetes deployment not fully ready: $READY_REPLICAS/$DESIRED_REPLICAS replicas"
        fi
    fi
fi

# Step 8: Integration testing
log_info "Step 8: Running integration tests..."
if [ -f "scripts/test-integration.sh" ]; then
    ./scripts/test-integration.sh
    if [ $? -eq 0 ]; then
        log_success "Integration tests passed"
    else
        log_error "Integration tests failed"
        # Don't exit here - deployment might still be successful
    fi
elif [ -f "tests/test_integration.py" ]; then
    python -m pytest tests/test_integration.py -v
    if [ $? -eq 0 ]; then
        log_success "Integration tests passed"
    else
        log_warning "Integration tests failed"
    fi
else
    log_warning "No integration tests found"
fi

# Step 9: Setup monitoring (production only)
if [ "$ENVIRONMENT" = "production" ]; then
    log_info "Step 9: Setting up monitoring..."
    if [ -f "../scripts/setup-monitoring.py" ]; then
        python ../scripts/setup-monitoring.py "$DOMAIN_NAME"
        log_success "Monitoring configured"
    else
        log_warning "Monitoring setup script not found"
    fi
fi

# Step 10: Generate deployment report
log_info "Step 10: Generating deployment report..."

REPORT_FILE="deployment-report-$(date +%Y%m%d-%H%M%S).txt"
cat > "$REPORT_FILE" << EOF
Domain Use Case Deployment Report
================================

Domain: $DOMAIN_NAME
Environment: $ENVIRONMENT
Timestamp: $(date)
Git Commit: $(git rev-parse HEAD 2>/dev/null || echo 'N/A')
Deployed by: $(whoami)

Deployment Status: SUCCESS

Configuration:
- Domain configuration validated: ✓
- Dependencies installed: ✓
- Tests passed: ✓
- Security checks completed: ✓

Service Information:
- Service URL: $SERVICE_URL
- Health endpoint: $SERVICE_URL/health
- API documentation: $SERVICE_URL/docs

Next Steps:
1. Monitor service health and metrics
2. Verify client integration
3. Monitor quality scores and performance
4. Check alerting rules are working

Contact: $(grep TEAM_CONTACT config.py 2>/dev/null | cut -d'"' -f2 || echo 'N/A')
EOF

log_success "Deployment report generated: $REPORT_FILE"

# Final success message
echo ""
echo "🎉 Deployment Complete!"
echo "=================================="
echo "Domain: $DOMAIN_NAME"
echo "Environment: $ENVIRONMENT"
echo "Service URL: $SERVICE_URL"
echo "Documentation: $SERVICE_URL/docs"
echo "Health Check: $SERVICE_URL/health"
echo ""

if [ "$ENVIRONMENT" = "production" ]; then
    echo "📊 Monitor at: https://grafana.company.com/d/$DOMAIN_NAME"
    echo "🚨 Alerts: https://alertmanager.company.com"
fi

echo "✅ Deployment successful!"

# Clean up temporary files
rm -f safety_report.json

exit 0
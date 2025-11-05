# 🚀 CI/CD Pipeline Guide

## Overview

Our CI/CD pipeline ensures code quality, automated testing, and reliable deployments through GitHub Actions. Every code change goes through comprehensive validation before reaching production.

## Pipeline Architecture

```mermaid
graph LR
    A[Code Push] --> B[CI Pipeline]
    B --> C[Quality Checks]
    B --> D[Unit Tests]
    B --> E[E2E Tests]
    B --> F[Accessibility Tests]
    B --> G[Performance Tests]
    C --> H[Build]
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I[Security Scan]
    I --> J{Branch?}
    J -->|develop| K[Deploy to Staging]
    J -->|main| L[Deploy to Production]
```

## Workflow Configuration

### Main Workflow (`.github/workflows/ci.yml`)

Our CI/CD pipeline consists of several parallel jobs:

#### 1. **Test & Quality Checks**
- **Node.js Matrix**: Tests on Node 18 & 20
- **Type Checking**: TypeScript compilation validation
- **Linting**: ESLint for code quality
- **Unit Tests**: Vitest with coverage reporting
- **Coverage Upload**: Codecov integration

```yaml
test:
  name: Test & Quality Checks
  runs-on: ubuntu-latest
  strategy:
    matrix:
      node-version: [18, 20]
  steps:
    - name: Checkout code
      uses: actions/checkout@v4
    - name: Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
    - name: Install dependencies
      run: npm ci
    - name: Type checking
      run: npm run type-check
    - name: Linting
      run: npm run lint
    - name: Run tests with coverage
      run: npm run test:coverage
```

#### 2. **Accessibility Testing**
- **Chromium Browser**: Accessibility-focused testing
- **axe-core Integration**: Automated a11y validation
- **WCAG Compliance**: AA level compliance checking

```yaml
accessibility:
  name: Accessibility Tests
  runs-on: ubuntu-latest
  steps:
    - name: Run accessibility tests
      run: npm run test:e2e -- --grep="accessibility"
```

#### 3. **End-to-End Testing**
- **Multi-browser**: Chrome, Firefox, Safari
- **Mobile Testing**: iOS and Android simulation
- **Cross-platform**: Desktop and mobile viewports

```yaml
e2e:
  name: End-to-End Tests
  steps:
    - name: Install Playwright browsers
      run: npx playwright install --with-deps
    - name: Run E2E tests
      run: npm run test:e2e
```

#### 4. **Performance Analysis**
- **Bundle Analysis**: Size optimization tracking
- **Lighthouse CI**: Core Web Vitals monitoring
- **Performance Budgets**: Automatic failure on regression

```yaml
performance:
  name: Performance Analysis
  steps:
    - name: Analyze bundle size
      run: npm run build:analyze
    - name: Run Lighthouse CI
      uses: treosh/lighthouse-ci-action@v12
```

#### 5. **Security Scanning**
- **Dependency Audit**: npm audit for vulnerabilities
- **Dependency Review**: GitHub security alerts
- **SAST Scanning**: Static analysis security testing

```yaml
security:
  name: Security Scan
  steps:
    - name: Run security audit
      run: npm audit --audit-level moderate
    - name: Run dependency vulnerability scan
      uses: actions/dependency-review-action@v4
```

## Quality Gates

### Branch Protection Rules

**Main Branch (`main`)**:
- ✅ Require status checks to pass
- ✅ Require branches to be up to date
- ✅ Require pull request reviews
- ✅ Dismiss stale reviews when new commits are pushed
- ✅ Require review from code owners
- ✅ Restrict pushes to administrators only

**Develop Branch (`develop`)**:
- ✅ Require status checks to pass
- ✅ Require branches to be up to date
- ✅ Allow fast-forward merges

### Required Status Checks

All these checks must pass before merging:

1. **Test (Node 18)** - Unit tests on Node.js 18
2. **Test (Node 20)** - Unit tests on Node.js 20
3. **Accessibility** - A11y compliance tests
4. **E2E** - End-to-end functionality tests
5. **Performance** - Lighthouse performance gates
6. **Security** - Security vulnerability scans

## Performance Benchmarks

### Lighthouse Thresholds

```json
{
  "assertions": {
    "categories:performance": ["error", {"minScore": 0.85}],
    "categories:accessibility": ["error", {"minScore": 0.9}],
    "categories:best-practices": ["error", {"minScore": 0.9}],
    "categories:seo": ["error", {"minScore": 0.8}],
    "first-contentful-paint": ["error", {"maxNumericValue": 2000}],
    "largest-contentful-paint": ["error", {"maxNumericValue": 3000}],
    "cumulative-layout-shift": ["error", {"maxNumericValue": 0.1}],
    "speed-index": ["error", {"maxNumericValue": 3000}],
    "interactive": ["error", {"maxNumericValue": 4000}]
  }
}
```

### Bundle Size Limits

- **Initial Bundle**: < 500KB gzipped
- **Vendor Chunks**: Properly split by functionality
- **Dynamic Imports**: Used for route-based code splitting

## Deployment Pipeline

### Staging Deployment (`develop` branch)

```bash
# Automatic deployment on develop branch merge
Deploy to staging:
  - Environment: staging.agenticquality.com
  - Database: staging database
  - Features: Feature flags enabled
  - Monitoring: Full observability stack
```

### Production Deployment (`main` branch)

```bash
# Automatic deployment on main branch merge
Deploy to production:
  - Environment: app.agenticquality.com
  - Database: production database
  - Features: Stable feature flags only
  - Monitoring: Production monitoring
  - Rollback: Automatic on failure
```

## Environment Variables

### Development
```bash
NODE_ENV=development
VITE_API_URL=http://localhost:3001
VITE_LIVE_DATA_WS_URL=ws://localhost:3002
```

### Staging
```bash
NODE_ENV=staging
VITE_API_URL=https://api-staging.agenticquality.com
VITE_LIVE_DATA_WS_URL=wss://ws-staging.agenticquality.com
```

### Production
```bash
NODE_ENV=production
VITE_API_URL=https://api.agenticquality.com
VITE_LIVE_DATA_WS_URL=wss://ws.agenticquality.com
```

## Monitoring & Observability

### Build Metrics
- **Build Time**: < 2 minutes
- **Test Execution**: < 5 minutes
- **Deployment Time**: < 1 minute

### Success Rates
- **Build Success Rate**: > 95%
- **Test Success Rate**: > 98%
- **Deployment Success Rate**: > 99%

### Alerts & Notifications

#### Slack Integration
```yaml
- name: Notify on failure
  if: failure()
  uses: 8398a7/action-slack@v3
  with:
    status: failure
    channel: '#frontend-alerts'
```

#### Email Notifications
- **Build Failures**: Immediate notification to team
- **Security Alerts**: Critical security issues
- **Performance Regressions**: Lighthouse score drops

## Secrets Management

### GitHub Secrets

Required secrets for CI/CD:

- `CODECOV_TOKEN`: Coverage reporting
- `LIGHTHOUSE_CI_TOKEN`: Performance monitoring
- `STAGING_DEPLOY_KEY`: Staging deployment
- `PRODUCTION_DEPLOY_KEY`: Production deployment
- `SLACK_WEBHOOK_URL`: Notification integration

### Secret Rotation

- **Monthly**: Rotate deployment keys
- **Quarterly**: Review and update API tokens
- **Annually**: Complete security audit

## Troubleshooting

### Common Issues

#### 1. Tests Failing in CI but Passing Locally

```bash
# Check Node.js version
node --version

# Clean install dependencies
rm -rf node_modules package-lock.json
npm ci

# Run tests with same environment
CI=true npm run test
```

#### 2. E2E Tests Timing Out

```typescript
// Increase timeout in playwright.config.ts
export default defineConfig({
  use: {
    timeout: 30000, // Increase from default
  },
  expect: {
    timeout: 10000, // Increase assertion timeout
  }
})
```

#### 3. Lighthouse Performance Regression

```bash
# Analyze bundle size
npm run build:analyze

# Check for large dependencies
npx bundlephobia <package-name>

# Profile runtime performance
npm run dev -- --profile
```

#### 4. Build Memory Issues

```yaml
# Increase Node.js memory in CI
- name: Build with increased memory
  run: NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### Debug Commands

```bash
# Run CI pipeline locally with act
act -j test

# Debug specific workflow
act -j accessibility --verbose

# Simulate production build
npm run build
npm run preview
```

## Best Practices

### 1. **Fail Fast Principle**
- Run fastest tests first (linting, type checking)
- Parallel execution for independent jobs
- Early termination on critical failures

### 2. **Idempotent Deployments**
- Same commit produces same build
- Environment-agnostic artifacts
- Rollback capability at any point

### 3. **Security First**
- No secrets in code or logs
- Minimal required permissions
- Regular dependency updates

### 4. **Observability**
- Comprehensive logging
- Performance monitoring
- Error tracking and alerting

## Metrics & KPIs

### Development Velocity
- **Deployment Frequency**: Daily to main
- **Lead Time**: < 2 hours from commit to production
- **Mean Time to Recovery**: < 30 minutes
- **Change Failure Rate**: < 5%

### Quality Metrics
- **Test Coverage**: > 80%
- **Code Quality Score**: A grade
- **Security Vulnerabilities**: 0 high/critical
- **Performance Score**: > 85

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Lighthouse CI Guide](https://github.com/GoogleChrome/lighthouse-ci)
- [Playwright CI Documentation](https://playwright.dev/docs/ci)
- [Security Best Practices](https://docs.github.com/en/actions/security-guides)
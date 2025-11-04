# Makefile
.PHONY: test test-watch test-unit test-integration coverage

# Run all tests
test:
	pytest tests/ -v --color=yes

# Watch mode - auto-run tests on file change
test-watch:
	pytest-watch tests/ -- -v --color=yes

# Unit tests only
test-unit:
	pytest tests/unit/ -v --color=yes

# Integration tests
test-integration:
	pytest tests/integration/ -v --color=yes

# Coverage report
coverage:
	pytest tests/ --cov=src --cov-report=html --cov-report=term
	@echo "Opening coverage report..."
	@python -m webbrowser htmlcov/index.html 2>/dev/null || true

# Run specific test
test-one:
	pytest tests/ -k $(TEST) -v --color=yes

# TDD cycle for new feature
tdd:
	@echo "1. Write failing test in tests/"
	@echo "2. Run: make test-watch"
	@echo "3. Implement in src/"
	@echo "4. Watch test pass"
	@echo "5. Refactor"
	@echo "6. Run: make coverage"

# Install dependencies
install:
	pip install -r requirements.txt

# Run the development server
dev:
	uvicorn src.api.main:app --reload --port 8000

# Clean up
clean:
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	rm -rf .pytest_cache htmlcov .coverage
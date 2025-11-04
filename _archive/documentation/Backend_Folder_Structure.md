# Backend Folder Structure

## Complete MoE System Organization

```
backend/
├── src/
│   ├── moe/                                    # 🎯 MIXTURE OF EXPERTS CORE SYSTEM
│   │   ├── __init__.py
│   │   │
│   │   ├── domains/                            # Domain Configuration Layer
│   │   │   ├── __init__.py
│   │   │   ├── base.py                         # Base domain class with dimensional framework
│   │   │   ├── data_annotation_domain.py       # Quality data focused domain
│   │   │   └── financial_trading_domain.py     # Profitable trades focused domain
│   │   │
│   │   ├── agents/                             # Agent Management Layer
│   │   │   ├── __init__.py
│   │   │   ├── base.py                         # Base agent with dimensional capabilities
│   │   │   ├── agent_manager.py                # Agent lifecycle and selection
│   │   │   ├── annotation_agents.py            # Annotation-specific agents
│   │   │   └── trading_agents.py               # Trading-specific agents
│   │   │
│   │   ├── tasks/                              # Task Definition Layer
│   │   │   ├── __init__.py
│   │   │   ├── base.py                         # Base task and result classes
│   │   │   ├── annotation_task.py              # Annotation task structure
│   │   │   └── trading_task.py                 # Trading task structure
│   │   │
│   │   ├── routing/                            # WHO - Agent Selection Layer
│   │   │   ├── __init__.py
│   │   │   ├── base.py                         # Base routing logic
│   │   │   ├── annotation_router.py            # Annotation domain routing
│   │   │   └── trading_router.py               # Trading domain routing
│   │   │
│   │   ├── aggregation/                        # HOW - Result Combination Layer
│   │   │   ├── __init__.py
│   │   │   ├── base.py                         # Base aggregation strategies
│   │   │   ├── annotation_aggregator.py        # Quality-focused aggregation
│   │   │   └── trading_aggregator.py           # Profitability-focused aggregation
│   │   │
│   │   ├── evaluation/                         # DID IT WORK - Assessment Layer
│   │   │   ├── __init__.py
│   │   │   ├── base.py                         # Base evaluation framework
│   │   │   ├── annotation_evaluator.py         # Quality data evaluation
│   │   │   └── trading_evaluator.py            # Profitable trades evaluation
│   │   │
│   │   ├── learning/                           # Continuous Improvement Layer
│   │   │   ├── __init__.py
│   │   │   ├── base.py                         # Base learning engine
│   │   │   ├── annotation_learning_engine.py   # Annotation domain learning
│   │   │   └── trading_learning_engine.py      # Trading domain learning
│   │   │
│   │   ├── annotation_moe_system.py            # Main annotation orchestrator
│   │   └── trading_moe_system.py               # Main trading orchestrator
│   │
│   ├── api/                                    # 🌐 API LAYER
│   │   ├── __init__.py
│   │   ├── main.py                             # FastAPI application
│   │   ├── dependencies.py                     # API dependencies
│   │   ├── models.py                           # Pydantic models
│   │   ├── routers/                            # API route modules
│   │   │   ├── __init__.py
│   │   │   ├── admin.py                        # Administrative endpoints
│   │   │   ├── analytics.py                    # Analytics endpoints
│   │   │   ├── client_projects.py              # Project management
│   │   │   ├── experts.py                      # Expert agent endpoints
│   │   │   ├── generation.py                   # Generation endpoints
│   │   │   └── orchestration.py                # MoE orchestration endpoints
│   │   ├── workflow_endpoints.py               # Workflow API endpoints
│   │   ├── workflow_endpoints_standalone.py    # Standalone workflow endpoints
│   │   └── guideline_analysis_api.py           # Guideline analysis API
│   │
│   ├── agents/                                 # 🤖 LEGACY AGENT SYSTEM
│   │   ├── __init__.py
│   │   ├── base_quality_agent.py               # Base quality agent
│   │   ├── accuracy_analysis_agent.py          # Accuracy analysis
│   │   ├── consistency_analysis_agent.py       # Consistency analysis
│   │   ├── behavioral_analysis_agent.py        # Behavioral analysis
│   │   ├── drift_detection_agent.py            # Drift detection
│   │   ├── efficiency_analysis_agent.py        # Efficiency analysis
│   │   ├── ux_developer_agent.py               # UX development
│   │   ├── validation_accuracy_agent.py        # Validation accuracy
│   │   └── moe_experts/                        # Legacy MoE experts
│   │       ├── __init__.py
│   │       ├── compliance_validation_agent.py
│   │       ├── domain_expert_persona.py
│   │       ├── entity_resolution_agent.py
│   │       ├── guideline_intelligence_orchestrator.py
│   │       ├── intent_preservation_agent.py
│   │       ├── json_structure_validator.py
│   │       ├── qa_manager_persona_expert.py
│   │       └── rubric_extraction_agent.py
│   │
│   ├── orchestration/                          # 🎼 ORCHESTRATION LAYER
│   │   ├── __init__.py
│   │   ├── master_orchestrator.py              # Main system orchestrator
│   │   └── domain_aware_router.py              # Domain-aware routing
│   │
│   ├── quality/                                # 📊 QUALITY MANAGEMENT
│   │   ├── __init__.py
│   │   ├── measurement_engine.py               # Quality measurement
│   │   ├── alert_manager.py                    # Quality alerting
│   │   ├── dynamic_adjustment_engine.py        # Dynamic adjustments
│   │   ├── signal_collector.py                 # Signal collection
│   │   ├── quality_manager_dashboard_api.py    # Quality dashboard API
│   │   └── models/                             # Quality data models
│   │       ├── __init__.py
│   │       ├── quality_alert.py
│   │       ├── quality_profile.py
│   │       ├── quality_rubric.py
│   │       ├── quality_score.py
│   │       └── quality_signal.py
│   │
│   ├── analytics/                              # 📈 ANALYTICS SYSTEM
│   │   ├── __init__.py
│   │   ├── models/                             # Analytics models
│   │   │   ├── __init__.py
│   │   │   ├── analytics_models.py
│   │   │   └── insight_models.py
│   │   ├── intelligence/                       # Intelligence engine
│   │   │   ├── __init__.py
│   │   │   └── intelligence_engine.py
│   │   └── real_time_processor/                # Real-time processing
│   │       ├── __init__.py
│   │       └── stream_processor.py
│   │
│   ├── memory/                                 # 🧠 KNOWLEDGE MANAGEMENT
│   │   ├── __init__.py
│   │   ├── memory_manager.py                   # Memory management
│   │   ├── guideline_knowledge_graph.py        # Guideline knowledge
│   │   ├── human_friendly_knowledge_graph.py   # Human-readable knowledge
│   │   ├── cross_project_memory.py             # Cross-project learning
│   │   └── unified_knowledge_integration.py    # Knowledge integration
│   │
│   ├── intelligence/                           # 🧮 INTELLIGENCE LAYER
│   │   ├── __init__.py
│   │   └── client_neutral_learning_system.py   # Client-neutral learning
│   │
│   ├── pipeline/                               # ⚙️ DATA PROCESSING PIPELINE
│   │   ├── __init__.py
│   │   ├── llm_extraction_pipeline.py          # LLM extraction
│   │   ├── unified_pipeline.py                 # Unified processing
│   │   ├── traceable_extraction_reasoning_pipeline.py  # Traceable extraction
│   │   ├── enhanced_extraction/                # Enhanced extraction
│   │   │   ├── __init__.py
│   │   │   ├── enhanced_table_processor.py
│   │   │   └── table_content_refiner.py
│   │   └── operational_inference/              # Operational inference
│   │       ├── __init__.py
│   │       ├── data_format_extractor.py
│   │       ├── decision_logic_extractor.py
│   │       ├── workflow_phase_detector.py
│   │       ├── team_requirement_inferencer.py
│   │       ├── extraction_completeness_checker.py
│   │       ├── extraction_agents/              # Extraction agents
│   │       │   ├── data_format_extractor.py
│   │       │   ├── decision_logic_extractor.py
│   │       │   └── workflow_phase_detector.py
│   │       ├── inference_engines/              # Inference engines
│   │       │   └── team_requirement_inferencer.py
│   │       └── industry_knowledge/             # Industry knowledge
│   │           └── annotation_standards_db.py
│   │
│   ├── workflows/                              # 🔄 WORKFLOW MANAGEMENT
│   │   ├── __init__.py
│   │   ├── workflow_engine.py                  # Workflow execution
│   │   ├── workflow_definition.py              # Workflow definitions
│   │   ├── building_blocks.py                  # Workflow components
│   │   └── templates.py                        # Workflow templates
│   │
│   ├── generation/                             # 🎭 AGENT GENERATION
│   │   ├── __init__.py
│   │   ├── llm_agent_generator.py              # LLM agent generation
│   │   ├── agent_generator_helpers.py          # Generation helpers
│   │   ├── template_manager.py                 # Template management
│   │   └── templates/                          # Agent templates
│   │       ├── expert_agent_template.py
│   │       └── orchestrator_agent_template.py
│   │
│   ├── experts/                                # 👨‍💼 DOMAIN EXPERTS
│   │   ├── __init__.py
│   │   ├── pattern_detection.py                # Pattern detection expert
│   │   └── interface_specification/            # Interface specification experts
│   │       ├── __init__.py
│   │       ├── annotation_interface_expert.py
│   │       ├── data_collection_expert.py
│   │       ├── data_ingestion_expert.py
│   │       ├── data_output_expert.py
│   │       └── data_preparation_expert.py
│   │
│   ├── data/                                   # 💾 DATA LAYER
│   │   ├── models/                             # Data models
│   │   │   ├── __init__.py
│   │   │   ├── data_models.py
│   │   │   └── client_project_models.py
│   │   └── pipeline/                           # Data pipeline
│   │       ├── __init__.py
│   │       ├── document_processor.py
│   │       └── real_time_streamer.py
│   │
│   ├── database/                               # 🗄️ DATABASE LAYER
│   │   ├── __init__.py
│   │   ├── config.py                           # Database configuration
│   │   ├── models.py                           # Database models
│   │   └── services.py                         # Database services
│   │
│   ├── engines/                                # 🚀 SPECIALIZED ENGINES
│   │   ├── __init__.py
│   │   ├── smart_recommendations_engine.py     # Recommendations
│   │   └── workflow_optimization_engine.py     # Workflow optimization
│   │
│   ├── integration/                            # 🔗 INTEGRATION LAYER
│   │   ├── __init__.py
│   │   └── analytics_pipeline_bridge.py        # Analytics integration
│   │
│   ├── contracts/                              # 📋 CONTRACT SYSTEM
│   │   ├── __init__.py
│   │   ├── base_contract.py                    # Base contract
│   │   ├── registry.py                         # Contract registry
│   │   └── validation.py                       # Contract validation
│   │
│   ├── reasoning/                              # 🤔 REASONING SYSTEM
│   │   ├── __init__.py
│   │   └── meta_reasoning.py                   # Meta-reasoning capabilities
│   │
│   ├── core/                                   # 💎 CORE SYSTEM
│   │   ├── __init__.py
│   │   └── base_expert.py                      # Base expert class
│   │
│   ├── system_orchestrator.py                  # 🎯 MAIN SYSTEM ORCHESTRATOR
│   └── __init__.py
│
├── requirements.txt                            # 📦 Dependencies
├── .env                                        # 🔐 Environment variables
└── venv/                                       # 🐍 Virtual environment
```

## Key Components by Layer

### 🎯 MoE Core System (`src/moe/`)
The heart of the Mixture of Experts architecture:

- **Domain Layer**: Business outcome and dimensional weight configuration
- **Agent Layer**: Specialized agents with dimensional capabilities
- **Task Layer**: Domain-specific task and result structures
- **Routing Layer**: WHO - Agent selection logic
- **Aggregation Layer**: HOW - Result combination strategies
- **Evaluation Layer**: DID IT WORK - Business outcome assessment
- **Learning Layer**: Continuous improvement and adaptation
- **Orchestrator Layer**: Main system coordination

### 🌐 API Layer (`src/api/`)
REST API interface for the system:

- **FastAPI Application**: Main API server
- **Route Modules**: Organized API endpoints
- **Models**: Pydantic data validation
- **Dependencies**: Shared API dependencies

### 🤖 Agent System (`src/agents/`)
Both new MoE and legacy agent implementations:

- **Base Agents**: Foundational agent classes
- **Quality Agents**: Specialized quality analysis agents
- **MoE Experts**: Legacy expert agent implementations

### 📊 Quality Management (`src/quality/`)
Quality measurement and control:

- **Measurement Engine**: Quality metric calculation
- **Alert Manager**: Quality threshold monitoring
- **Dynamic Adjustment**: Automatic quality tuning
- **Models**: Quality data structures

### 📈 Analytics System (`src/analytics/`)
Performance and insight generation:

- **Intelligence Engine**: Advanced analytics
- **Real-time Processor**: Stream processing
- **Models**: Analytics data structures

### 🧠 Knowledge Management (`src/memory/`)
Knowledge storage and retrieval:

- **Memory Manager**: Knowledge lifecycle
- **Knowledge Graphs**: Structured knowledge representation
- **Cross-project Learning**: Knowledge transfer

### ⚙️ Processing Pipeline (`src/pipeline/`)
Data processing and extraction:

- **LLM Extraction**: Language model processing
- **Operational Inference**: Business logic extraction
- **Enhanced Extraction**: Advanced data processing

## MoE System Flow

```
1. Task Creation
   ↓
2. Domain Selection (annotation/trading/medical/etc.)
   ↓
3. Agent Routing (WHO should handle this?)
   ↓
4. Task Execution (Parallel agent processing)
   ↓
5. Result Aggregation (HOW to combine results?)
   ↓
6. Business Outcome Evaluation (DID IT WORK?)
   ↓
7. Learning and Adaptation (How to improve?)
   ↓
8. System Updates (Apply improvements)
```

## Domain Extension Pattern

To add a new domain (e.g., medical diagnosis):

```
src/moe/
├── domains/medical_diagnosis_domain.py          # Domain config
├── agents/medical_agents.py                     # Medical specialists
├── tasks/medical_task.py                        # Medical task structure
├── routing/medical_router.py                    # Medical routing logic
├── aggregation/medical_aggregator.py            # Medical aggregation
├── evaluation/medical_evaluator.py              # Medical evaluation
├── learning/medical_learning_engine.py          # Medical learning
└── medical_moe_system.py                        # Medical orchestrator
```

## Key Files for Understanding

1. **`src/moe/domains/base.py`** - 10-dimensional framework foundation
2. **`src/moe/annotation_moe_system.py`** - Complete annotation system example
3. **`src/moe/trading_moe_system.py`** - Complete trading system example
4. **`src/moe/evaluation/base.py`** - Business outcome evaluation framework
5. **`src/system_orchestrator.py`** - Legacy system orchestrator
6. **`src/api/main.py`** - API entry point

This structure separates concerns while maintaining the flexibility to support multiple domains with different business outcomes and priorities.
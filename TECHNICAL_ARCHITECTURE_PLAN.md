# Technical Architecture Plan: GuidelineAnalyzer → Backend-MoE Integration

## 🎯 **What We Need to Architect to Make This Happen**

Based on comprehensive analysis of Backend-MoE's existing architecture and GuidelineAnalyzer's capabilities, here's the complete technical architecture plan:

---

## 🏗️ **PHASE 1: INTEGRATION BRIDGE ARCHITECTURE**

### **1.1 GuidelineAnalyzer Integration Service**

**NEW COMPONENT**: `backend-moe/core/guideline_integration/`

```python
# backend-moe/core/guideline_integration/guideline_analyzer_bridge.py
class GuidelineAnalyzerBridge:
    """
    Bridge service that imports and executes GuidelineAnalyzer pipeline
    within Backend-MoE's context.
    """
    def __init__(self):
        # Import GuidelineAnalyzer components
        sys.path.append("/path/to/agenticquality/backend-moe/guidelineanalyzer")
        from run_consolidated_dspy_pipeline import run_consolidated_dspy_pipeline
        self.dspy_pipeline = run_consolidated_dspy_pipeline

    async def process_guideline(self, guideline_text: str, metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Execute GuidelineAnalyzer and return structured results"""
        # Direct execution of existing GuidelineAnalyzer
        results = self.dspy_pipeline(guideline_text, metadata)
        return results
```

**Integration Points Identified**:
- ✅ Workflow Engine: Lines 93-199 (execute_workflow method)
- ✅ Expert Orchestrator: Lines 36-410 (GuidelineIntelligenceOrchestrator)
- ✅ API Models: Lines 1-50 (request/response validation)
- ✅ Database Models: Existing ClientProject, WorkflowDefinition schemas

### **1.2 Data Transformation Layer**

**NEW COMPONENT**: `backend-moe/core/guideline_integration/data_transformers.py`

```python
class GuidelineToBackendTransformer:
    """
    Transforms GuidelineAnalyzer JSON output to Backend-MoE database entities.
    """

    def transform_to_client_project(self, guideline_results: Dict) -> ClientProject:
        """
        Business Intelligence Summary → ClientProject
        """
        business_intel = guideline_results["business_intelligence_summary"]

        return ClientProject(
            name=self._extract_project_name(guideline_results),
            domain=self._extract_domain(guideline_results),
            business_metrics=BusinessMetrics(
                accuracy_target=self._extract_accuracy_target(business_intel),
                cost_budget=self._extract_cost_budget(business_intel),
                timeline_estimate=self._extract_timeline(business_intel),
                roi_target=self._extract_roi_target(business_intel)
            ),
            quality_requirements=self._transform_quality_requirements(business_intel),
            compliance_requirements=self._transform_compliance_requirements(business_intel)
        )

    def transform_to_workflow_definition(self, guideline_results: Dict) -> WorkflowDefinition:
        """
        Expert Extraction Results → WorkflowDefinition with automation levels
        """
        workflow_analysis = guideline_results["expert_extraction_results"]["Workflow_Specialist_DSPy_Signature"]

        return WorkflowDefinition(
            steps=self._create_workflow_steps(workflow_analysis),
            automation_config=self._extract_automation_levels(workflow_analysis),
            quality_gates=self._extract_quality_gates(workflow_analysis),
            handoff_rules=self._extract_handoff_rules(workflow_analysis)
        )

    def transform_to_expert_routing_config(self, guideline_results: Dict) -> ExpertRoutingConfig:
        """
        Agent Architect + Resource Planner → Expert routing configuration
        """
        agent_analysis = guideline_results["expert_extraction_results"]["Agent_Architect_DSPy_Signature"]
        resource_analysis = guideline_results["expert_extraction_results"]["Resource_Planner_DSPy_Signature"]

        return ExpertRoutingConfig(
            certification_requirements=self._extract_certifications(resource_analysis),
            productivity_targets=self._extract_productivity_targets(resource_analysis),
            cost_constraints=self._extract_cost_constraints(resource_analysis),
            ai_human_handoff_rules=self._extract_handoff_rules(agent_analysis),
            confidence_thresholds=self._extract_confidence_thresholds(agent_analysis)
        )
```

---

## 🎮 **PHASE 2: API LAYER ENHANCEMENTS**

### **2.1 New API Endpoints**

**MODIFY**: `backend-moe/api/main.py`

```python
# New guideline processing endpoints
@app.post("/api/v1/guidelines/upload-and-process")
async def upload_and_process_guideline(
    file: UploadFile = File(...),
    project_metadata: Optional[str] = Form(None)
) -> GuidelineProcessingResponse:
    """
    Upload PDF guideline and automatically create Backend-MoE project
    """

@app.post("/api/v1/guidelines/process-text")
async def process_guideline_text(
    request: GuidelineTextProcessingRequest
) -> GuidelineProcessingResponse:
    """
    Process guideline text directly and create project
    """

@app.get("/api/v1/guidelines/processing-status/{processing_id}")
async def get_processing_status(processing_id: str) -> ProcessingStatusResponse:
    """
    Get real-time status of guideline processing
    """
```

**NEW API MODELS**: `backend-moe/api/api_models.py`

```python
class GuidelineProcessingRequest(BaseModel):
    guideline_text: str
    project_name: str
    domain: str
    metadata: Optional[Dict[str, Any]] = None

class GuidelineProcessingResponse(BaseModel):
    processing_id: str
    status: str  # "processing", "completed", "failed"
    project_id: Optional[str] = None
    expert_analysis_summary: Optional[Dict[str, Any]] = None
    estimated_completion_time: Optional[datetime] = None

class ProcessingStatusResponse(BaseModel):
    processing_id: str
    status: str
    current_stage: str
    progress_percentage: float
    stages_completed: List[str]
    result: Optional[Dict[str, Any]] = None
```

### **2.2 Enhanced Project Creation Endpoint**

**MODIFY**: `backend-moe/api/routers/projects.py`

```python
@router.post("/create-from-guideline")
async def create_project_from_guideline(
    request: GuidelineProjectCreationRequest
) -> ProjectCreationResponse:
    """
    Create fully configured project from guideline analysis
    """
    # Use GuidelineAnalyzerBridge to process
    # Transform results to project entities
    # Create project with intelligent configuration
```

---

## ⚙️ **PHASE 3: ENHANCED WHO/HOW/DID IT WORK FRAMEWORK**

### **3.1 Guideline-Aware Expert Routing (WHO)**

**NEW COMPONENT**: `backend-moe/core/routing/guideline_aware_router.py`

```python
class GuidelineAwareExpertRouter:
    """
    Enhanced expert routing that uses extracted guideline requirements
    """

    def __init__(self, base_router: DomainAwareRouter, guideline_config: ExpertRoutingConfig):
        self.base_router = base_router
        self.guideline_config = guideline_config

    async def route_with_guideline_intelligence(self, task: Task) -> RoutingDecision:
        """
        Route tasks using extracted guideline requirements:
        - Certification requirements (AHIMA CCS for ICD-10)
        - Quality thresholds (95% accuracy minimum)
        - Cost constraints ($65k per expert max)
        - Productivity targets (18 records/hour)
        """

        # Get base routing options
        base_options = await self.base_router.get_routing_options(task)

        # Filter by guideline requirements
        qualified_experts = []
        for expert in base_options:
            if self._meets_certification_requirements(expert, task):
                if self._meets_quality_threshold(expert, task):
                    if self._within_cost_constraints(expert, task):
                        if self._meets_productivity_targets(expert, task):
                            qualified_experts.append(expert)

        # Select optimal expert using guideline criteria
        return self._select_optimal_expert(qualified_experts, task)
```

### **3.2 Guideline-Informed Workflow Orchestration (HOW)**

**ENHANCE**: `backend-moe/core/workflows/workflow_engine.py`

```python
class GuidelineInformedWorkflowEngine(WorkflowExecutionEngine):
    """
    Enhanced workflow engine that uses extracted automation levels and quality gates
    """

    def __init__(self, base_engine: WorkflowExecutionEngine, guideline_config: WorkflowConfig):
        super().__init__(base_engine.domain_router, base_engine.agent_registry, base_engine.memory_manager)
        self.guideline_config = guideline_config

    async def execute_with_guideline_intelligence(self, workflow: WorkflowDefinition, input_data: Dict[str, Any]) -> ExecutionResult:
        """
        Execute workflow with:
        - Extracted automation levels (90% step 1, 35% step 4)
        - AI-human handoff rules (confidence < 85%)
        - Quality gates (95% accuracy requirement)
        - SLA monitoring (24-hour completion)
        """

        # Apply guideline automation levels
        enhanced_workflow = self._apply_automation_levels(workflow)

        # Add quality gates based on extraction
        quality_enhanced_workflow = self._add_quality_gates(enhanced_workflow)

        # Execute with handoff monitoring
        return await self._execute_with_handoff_monitoring(quality_enhanced_workflow, input_data)
```

### **3.3 Guideline-Based Evaluation System (DID IT WORK)**

**NEW COMPONENT**: `backend-moe/core/evaluation/guideline_evaluator.py`

```python
class GuidelineBasedEvaluator:
    """
    Evaluates results against extracted guideline requirements
    """

    def __init__(self, qa_targets: QualityTargets, compliance_requirements: ComplianceRequirements):
        self.qa_targets = qa_targets
        self.compliance_requirements = compliance_requirements

    async def evaluate_with_guideline_intelligence(self, results: ExecutionResult) -> GuidelineComplianceEvaluation:
        """
        Comprehensive evaluation against extracted requirements:
        - Accuracy: 95% target from QA Manager
        - Productivity: 18 records/hour from Resource Planner
        - Cost: $1,070k budget compliance
        - ROI: 14% target achievement
        - Statistical validation: Chi-square test, n=384
        - Compliance: HIPAA, FDA 21 CFR, SOC 2
        """

        evaluation = GuidelineComplianceEvaluation()

        # Accuracy evaluation against extracted target
        evaluation.accuracy_compliance = await self._evaluate_accuracy(results)

        # Productivity evaluation against extracted target
        evaluation.productivity_compliance = await self._evaluate_productivity(results)

        # Cost tracking against extracted budget
        evaluation.cost_compliance = await self._evaluate_cost_efficiency(results)

        # ROI evaluation against extracted target
        evaluation.roi_compliance = await self._evaluate_roi_achievement(results)

        # Statistical validation using extracted methods
        evaluation.statistical_validation = await self._perform_statistical_validation(results)

        # Compliance monitoring against extracted requirements
        evaluation.compliance_status = await self._check_compliance_requirements(results)

        return evaluation
```

---

## 📊 **PHASE 4: DATABASE ENHANCEMENTS**

### **4.1 New Database Models**

**ADD TO**: `backend-moe/core/database/models.py`

```python
class GuidelineAnalysisResult(Base):
    """Store original GuidelineAnalyzer output"""
    __tablename__ = "guideline_analysis_results"

    id = Column(String, primary_key=True)
    project_id = Column(String, ForeignKey("client_projects.id"))
    original_guideline_text = Column(Text)
    dspy_extraction_results = Column(JSON)  # Full GuidelineAnalyzer JSON
    business_intelligence_summary = Column(JSON)
    processing_metadata = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

class ExpertRoutingConfig(Base):
    """Configuration for guideline-aware expert routing"""
    __tablename__ = "expert_routing_configs"

    id = Column(String, primary_key=True)
    project_id = Column(String, ForeignKey("client_projects.id"))
    certification_requirements = Column(JSON)
    productivity_targets = Column(JSON)
    cost_constraints = Column(JSON)
    ai_human_handoff_rules = Column(JSON)
    confidence_thresholds = Column(JSON)

class QualityMonitoringConfig(Base):
    """Quality monitoring based on extracted requirements"""
    __tablename__ = "quality_monitoring_configs"

    id = Column(String, primary_key=True)
    project_id = Column(String, ForeignKey("client_projects.id"))
    accuracy_targets = Column(JSON)
    statistical_methods = Column(JSON)  # Chi-square, sample sizes
    alert_thresholds = Column(JSON)
    compliance_requirements = Column(JSON)
```

---

## 🔄 **PHASE 5: FRONTEND INTEGRATION**

### **5.1 Replace Mock Data with Live APIs**

**MODIFY**: `frontend/components/enhanced-existing/EnhancedGuidelineIntelligenceCenterWithClientData.tsx`

```typescript
// Replace static mock data with live API calls
const useGuidelineAnalysis = (projectId: string) => {
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch real guideline analysis data
    fetch(`/api/v1/projects/${projectId}/guideline-analysis`)
      .then(response => response.json())
      .then(data => {
        setAnalysisData(data);
        setLoading(false);
      });
  }, [projectId]);

  return { analysisData, loading };
};
```

### **5.2 Real-Time Processing Status**

**NEW COMPONENT**: `frontend/components/guideline-processing/ProcessingStatusMonitor.tsx`

```typescript
const ProcessingStatusMonitor = ({ processingId }: { processingId: string }) => {
  const [status, setStatus] = useState<ProcessingStatus | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      fetch(`/api/v1/guidelines/processing-status/${processingId}`)
        .then(response => response.json())
        .then(data => setStatus(data));
    }, 2000);

    return () => clearInterval(interval);
  }, [processingId]);

  return (
    <div className="processing-status">
      <ProgressBar percentage={status?.progress_percentage || 0} />
      <StageIndicator
        currentStage={status?.current_stage}
        completedStages={status?.stages_completed || []}
      />
    </div>
  );
};
```

---

## 🚀 **IMPLEMENTATION ROADMAP**

### **Sprint 1: Core Integration Bridge (2 weeks)**
- ✅ Build GuidelineAnalyzerBridge service
- ✅ Create basic data transformation layer
- ✅ Add new API endpoints for guideline processing
- ✅ Test end-to-end pipeline with sample guideline

### **Sprint 2: Enhanced Routing & Orchestration (2 weeks)**
- ✅ Implement GuidelineAwareExpertRouter
- ✅ Enhance WorkflowEngine with automation levels
- ✅ Add quality gates and handoff rules
- ✅ Create comprehensive evaluation system

### **Sprint 3: Database & Real-time Features (1 week)**
- ✅ Add new database models
- ✅ Implement real-time processing status
- ✅ Add background job processing
- ✅ Performance optimization

### **Sprint 4: Frontend Integration (1 week)**
- ✅ Replace mock data with live APIs
- ✅ Add real-time processing monitor
- ✅ Update dashboard with actual guideline data
- ✅ End-to-end testing and polish

---

## 💡 **KEY ARCHITECTURAL DECISIONS**

### **Decision 1: Direct Import vs API Integration**
**Chosen**: Direct Import
**Rationale**: GuidelineAnalyzer is stable, eliminating network latency and simplifying error handling.

### **Decision 2: Synchronous vs Asynchronous Processing**
**Chosen**: Asynchronous with Status Polling
**Rationale**: GuidelineAnalyzer processing can take 30-60 seconds; async prevents API timeouts.

### **Decision 3: Data Storage Strategy**
**Chosen**: Store Both Original and Transformed Data
**Rationale**: Preserves audit trail while enabling fast queries on transformed data.

### **Decision 4: Frontend Integration Approach**
**Chosen**: Progressive Enhancement
**Rationale**: Existing components work; gradually replace mock data with live APIs.

---

## 🎯 **SUCCESS METRICS**

### **Technical Metrics**
- ✅ End-to-end processing time: < 90 seconds
- ✅ API response time: < 5 seconds (status endpoints)
- ✅ Data transformation accuracy: 100%
- ✅ System availability: > 99.5%

### **Business Metrics**
- ✅ Projects auto-configured from guidelines: 100%
- ✅ Manual configuration time reduction: > 80%
- ✅ Expert routing accuracy improvement: > 30%
- ✅ Quality monitoring coverage: 100%

This architecture creates a seamless, intelligent integration that transforms unstructured guidelines into fully operational, intelligently configured quality management systems in Backend-MoE.
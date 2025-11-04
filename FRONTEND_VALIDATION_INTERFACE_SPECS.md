# Frontend Validation Interface Specifications

## 🎯 **What Needs to Be Built: Human Validation UI Components**

The backend validation infrastructure is complete, but you need to build the frontend interfaces for human validators to interact with the system.

---

## 🖥️ **Required UI Components**

### **1. Validation Dashboard**

**Purpose**: Main interface for validators to see their pending tasks

**API Endpoint**: `GET /api/validation/tasks/{validator_role}`

**Component Specification**:
```typescript
interface ValidationDashboardProps {
  validatorRole: 'QM' | 'Operations_Manager' | 'Technical_Lead' | 'Executive' | 'Compliance_Officer';
}

interface ValidationTask {
  task_id: string;
  inference_id: string;
  inference_data: {
    finding: string;
    value: any;
    confidence: number;
    validation_questions: string[];
    alternative_options: AlternativeOption[];
    validation_status: string;
  };
  priority: 'high' | 'medium' | 'low';
  estimated_review_time_minutes: number;
  created_timestamp: string;
}

interface ValidationDashboardState {
  pendingTasks: ValidationTask[];
  totalTasks: number;
  estimatedTimeMinutes: number;
  tasksByPriority: {
    high: ValidationTask[];
    medium: ValidationTask[];
    low: ValidationTask[];
  };
}
```

**UI Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ Validation Dashboard - Quality Manager                      │
├─────────────────────────────────────────────────────────────┤
│ 📊 Summary: 12 pending tasks, ~36 minutes estimated        │
│                                                             │
│ 🔴 High Priority (3 tasks)                                │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Task: accuracy_target                                   │ │
│ │ Original: "95% accuracy standard"                       │ │
│ │ Questions: What accuracy level does client prefer?      │ │
│ │ Time: 5 min  [Review] [Skip]                           │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ 🟡 Medium Priority (7 tasks)                              │
│ 🟢 Low Priority (2 tasks)                                 │
└─────────────────────────────────────────────────────────────┘
```

### **2. Task Validation Interface**

**Purpose**: Detailed interface for validating individual inferences

**API Endpoint**: `POST /api/validation/submit`

**Component Specification**:
```typescript
interface TaskValidationProps {
  task: ValidationTask;
  onSubmit: (validation: ValidationResponse) => void;
  onSkip: () => void;
}

interface ValidationResponse {
  task_id: string;
  validator_id: string;
  validator_role: string;
  validation_action: 'approve' | 'modify' | 'reject' | 'request_pilot';
  modified_inference?: any;
  validation_reasoning: string;
  confidence_adjustment?: number;
  alternative_suggestions?: any[];
  implementation_notes: string;
}
```

**UI Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ Task Validation - accuracy_target                          │
├─────────────────────────────────────────────────────────────┤
│ 🔍 Original Inference:                                     │
│ Finding: accuracy_target                                    │
│ Value: "95% accuracy standard"                              │
│ Confidence: 0.80                                            │
│ Source: QA Manager Expert                                   │
│                                                             │
│ ❓ Validation Questions:                                    │
│ • What accuracy level does client prefer?                  │
│ • Any specific statistical requirements?                   │
│                                                             │
│ 🔄 Alternative Options:                                     │
│ ○ 90% for cost optimization ($5k savings)                  │
│ ○ 95% industry standard (baseline)                         │
│ ○ 98% for regulatory compliance (+$10k cost)               │
│                                                             │
│ ✏️ Your Validation:                                         │
│ Action: ○ Approve ● Modify ○ Reject ○ Request Pilot       │
│                                                             │
│ Modified Value: [98% accuracy - regulatory compliance]     │
│ Reasoning: [Client operates in high-regulation env...]     │
│ Confidence: [0.92] ▮▮▮▮▮▮▮▮▮▯                             │
│                                                             │
│ [Submit Validation] [Save Draft] [Cancel]                  │
└─────────────────────────────────────────────────────────────┘
```

### **3. Batch Validation Interface**

**Purpose**: Validate multiple related inferences together

**API Endpoint**: `POST /api/validation/batch`

**Component Specification**:
```typescript
interface BatchValidationProps {
  tasks: ValidationTask[];
  analysisId: string;
  onBatchSubmit: (responses: ValidationResponse[]) => void;
}
```

**UI Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ Batch Validation - Healthcare Project Analysis             │
├─────────────────────────────────────────────────────────────┤
│ 📋 Validating 5 related inferences                         │
│                                                             │
│ ✅ 1. accuracy_target: Modified to 98%                     │
│ ✅ 2. team_structure: Approved as-is                       │
│ ⏳ 3. automation_level: [In Review]                        │
│ ⏳ 4. compliance_requirements: [Pending]                   │
│ ⏳ 5. cost_estimation: [Pending]                           │
│                                                             │
│ Progress: ▮▮▮▮▯▯▯▯▯▯ 40% Complete                          │
│                                                             │
│ [Continue] [Submit Batch] [Save Progress]                  │
└─────────────────────────────────────────────────────────────┘
```

### **4. Validation Progress Tracking**

**Purpose**: Track validation progress across entire analysis

**API Endpoint**: `GET /api/validation/analysis/{analysis_id}/status`

**Component Specification**:
```typescript
interface ValidationProgressProps {
  analysisId: string;
}

interface ValidationProgress {
  analysis_id: string;
  total_inferences: number;
  completed_validations: number;
  pending_validations: number;
  completion_percentage: number;
  is_complete: boolean;
}
```

### **5. Learning Insights Dashboard**

**Purpose**: Show how validation feedback improves the system

**API Endpoint**: `GET /api/validation/learning/insights`

**Component Specification**:
```typescript
interface LearningInsightsProps {
  timeframe: number; // days back
}

interface LearningInsights {
  performance_report: {
    overall_metrics: {
      total_validations: number;
      success_rate: number;
      avg_confidence_improvement: number;
    };
  };
  learning_system_status: {
    active_patterns: number;
    training_examples_available: number;
  };
}
```

---

## 🔌 **API Integration Examples**

### **Fetch Pending Tasks**:
```typescript
const fetchValidationTasks = async (validatorRole: string) => {
  const response = await fetch(`/api/validation/tasks/${validatorRole}`);
  const data = await response.json();

  if (data.success) {
    return {
      tasks: data.tasks,
      totalTasks: data.total_tasks,
      estimatedTime: data.estimated_time_minutes
    };
  }
  throw new Error(data.error);
};
```

### **Submit Validation**:
```typescript
const submitValidation = async (validation: ValidationResponse) => {
  const response = await fetch('/api/validation/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validation)
  });

  const result = await response.json();
  return result.success;
};
```

### **Check Progress**:
```typescript
const checkValidationProgress = async (analysisId: string) => {
  const response = await fetch(`/api/validation/analysis/${analysisId}/status`);
  const data = await response.json();

  return {
    completionPercentage: data.completion_percentage,
    isComplete: data.is_complete,
    pendingTasks: data.pending_validations
  };
};
```

---

## 🎨 **UI/UX Considerations**

### **1. User Experience Flow**:
```
Login → Role Selection → Dashboard → Task Selection → Validation Form → Submit → Next Task
```

### **2. Key UI Features Needed**:
- ✅ **Role-based access** (QM sees different tasks than Operations Manager)
- ✅ **Priority-based task ordering** (high priority tasks first)
- ✅ **Time estimation** (help users plan their validation work)
- ✅ **Alternative options display** (show multiple approaches clearly)
- ✅ **Validation reasoning capture** (structured feedback for learning)
- ✅ **Progress tracking** (show completion status)
- ✅ **Batch operations** (validate related inferences together)

### **3. Responsive Design Requirements**:
- ✅ **Desktop primary** (detailed validation work)
- ✅ **Tablet support** (review and quick approvals)
- ✅ **Mobile basic** (progress checking, urgent approvals)

### **4. Accessibility**:
- ✅ **Keyboard navigation** (for power users)
- ✅ **Screen reader support**
- ✅ **High contrast mode**
- ✅ **Keyboard shortcuts** (approve: A, modify: M, reject: R)

---

## 📱 **Sample React Components**

### **ValidationDashboard.tsx**:
```typescript
import React, { useState, useEffect } from 'react';

interface ValidationDashboardProps {
  validatorRole: string;
}

const ValidationDashboard: React.FC<ValidationDashboardProps> = ({ validatorRole }) => {
  const [tasks, setTasks] = useState<ValidationTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchValidationTasks(validatorRole)
      .then(data => {
        setTasks(data.tasks);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching tasks:', error);
        setLoading(false);
      });
  }, [validatorRole]);

  const handleTaskSelect = (task: ValidationTask) => {
    // Navigate to task validation interface
  };

  if (loading) return <div>Loading validation tasks...</div>;

  return (
    <div className="validation-dashboard">
      <header>
        <h1>Validation Dashboard - {validatorRole.replace('_', ' ')}</h1>
        <div className="summary">
          📊 {tasks.length} pending tasks, ~{tasks.reduce((sum, task) => sum + task.estimated_review_time_minutes, 0)} minutes estimated
        </div>
      </header>

      <div className="task-sections">
        {['high', 'medium', 'low'].map(priority => (
          <TaskSection
            key={priority}
            priority={priority}
            tasks={tasks.filter(task => task.priority === priority)}
            onTaskSelect={handleTaskSelect}
          />
        ))}
      </div>
    </div>
  );
};
```

### **TaskValidationForm.tsx**:
```typescript
const TaskValidationForm: React.FC<TaskValidationProps> = ({ task, onSubmit }) => {
  const [validationAction, setValidationAction] = useState<string>('');
  const [modifiedValue, setModifiedValue] = useState('');
  const [reasoning, setReasoning] = useState('');

  const handleSubmit = () => {
    const validation: ValidationResponse = {
      task_id: task.task_id,
      validator_id: getCurrentUserId(),
      validator_role: getCurrentUserRole(),
      validation_action: validationAction as any,
      modified_inference: validationAction === 'modify' ? {
        ...task.inference_data,
        value: modifiedValue
      } : undefined,
      validation_reasoning: reasoning,
      implementation_notes: ''
    };

    onSubmit(validation);
  };

  return (
    <div className="task-validation-form">
      <div className="original-inference">
        <h3>🔍 Original Inference</h3>
        <div>Finding: {task.inference_data.finding}</div>
        <div>Value: {JSON.stringify(task.inference_data.value)}</div>
        <div>Confidence: {task.inference_data.confidence}</div>
      </div>

      <div className="validation-questions">
        <h3>❓ Validation Questions</h3>
        {task.inference_data.validation_questions.map((question, i) => (
          <div key={i}>• {question}</div>
        ))}
      </div>

      <div className="validation-actions">
        <h3>✏️ Your Validation</h3>

        <div className="action-selection">
          {['approve', 'modify', 'reject', 'request_pilot'].map(action => (
            <label key={action}>
              <input
                type="radio"
                name="validation_action"
                value={action}
                checked={validationAction === action}
                onChange={(e) => setValidationAction(e.target.value)}
              />
              {action.charAt(0).toUpperCase() + action.slice(1)}
            </label>
          ))}
        </div>

        {validationAction === 'modify' && (
          <div className="modification-input">
            <label>Modified Value:</label>
            <textarea
              value={modifiedValue}
              onChange={(e) => setModifiedValue(e.target.value)}
              placeholder="Enter your modified value..."
            />
          </div>
        )}

        <div className="reasoning-input">
          <label>Reasoning:</label>
          <textarea
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            placeholder="Explain your validation decision..."
            required
          />
        </div>

        <div className="form-actions">
          <button
            onClick={handleSubmit}
            disabled={!validationAction || !reasoning.trim()}
            className="submit-button"
          >
            Submit Validation
          </button>
        </div>
      </div>
    </div>
  );
};
```

---

## 🚀 **Implementation Priority**

**Phase 1 (MVP)**:
1. ✅ ValidationDashboard component
2. ✅ TaskValidationForm component
3. ✅ Basic API integration
4. ✅ Role-based task filtering

**Phase 2 (Enhanced)**:
1. ✅ Batch validation interface
2. ✅ Progress tracking dashboard
3. ✅ Learning insights display
4. ✅ Advanced UI/UX features

**Phase 3 (Advanced)**:
1. ✅ Real-time updates (WebSocket)
2. ✅ Collaborative validation
3. ✅ Mobile optimization
4. ✅ Analytics and reporting

The backend infrastructure is complete and running. You now need to build these frontend components to create the complete human validation workflow.
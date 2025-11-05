/**
 * Centralized Demo Data Container for Client Use Cases
 *
 * This file contains all demo data that can be easily swapped out
 * for different client projects and use cases.
 */

// ===== TYPE DEFINITIONS =====

export interface ClientProject {
  id: string;
  name: string;
  description: string;
  industry: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  isRealProject?: boolean;

  // Business Metrics
  businessMetrics: {
    timeReduction: string;
    costSavings: string;
    accuracyTarget: string;
    throughputIncrease: string;
    automationLevel: string;
  };

  // Workflow Configuration
  workflow: {
    totalDuration: number; // minutes
    expectedAgents: number;
    expectedSteps: number;
    estimatedTime: string;
    accuracy: string;
    steps: WorkflowStep[];
  };

  // Extracted Intelligence
  extractedSections: {
    workflowSteps: ExtractedWorkflowStep[];
    qualityRequirements: QualityRequirement[];
    agentRequirements: AgentRequirement[];
    businessRequirements: BusinessRequirement[];
  };

  // Project Metadata
  metadata: {
    sourcePage: number;
    confidence: number;
    textLength: number;
    guidelineQuote: string;
    extractionDate: string;
    lastUpdated?: string;
  };
}

export interface WorkflowStep {
  name: string;
  type: string;
  duration: number; // minutes
  automationLevel: number; // percentage
  agents: Agent[];
  inputs: string[];
  outputs: string[];
  currentTask?: string;
  queueSize?: number;
}

export interface Agent {
  name: string;
  type: 'ai' | 'human';
  status: 'active' | 'idle' | 'processing';
  specialization?: string;
}

export interface ExtractedWorkflowStep {
  id: string;
  type?: 'workflow';
  title: string;
  content: string;
  sourcePage: number;
  confidence: number;
  validated: boolean;
  guidelineQuote?: string;
  rationale?: string;
}

export interface QualityRequirement {
  id: string;
  type?: 'quality';
  title: string;
  content: string;
  sourcePage: number;
  confidence?: number;
  validated?: boolean;
  guidelineQuote?: string;
  rationale?: string;
}

export interface AgentRequirement {
  id: string;
  type?: 'agent';
  title: string;
  content: string;
  sourcePage: number;
  confidence?: number;
  validated?: boolean;
  guidelineQuote?: string;
  rationale?: string;
  name?: string;
}

export interface BusinessRequirement {
  id: string;
  type?: 'requirement';
  title: string;
  content: string;
  sourcePage: number;
  confidence?: number;
  validated?: boolean;
  guidelineQuote?: string;
  rationale?: string;
  priority?: string;
}

// ===== CLIENT PROJECT DATA =====

export const CLIENT_PROJECTS: Record<string, ClientProject> = {
  // ===== REAL E-COMMERCE COMPANY PROJECT =====
  'amazon-retail-q4': {
    id: 'amazon-retail-q4',
    name: 'Amazon Retail Q4 Product Quality Initiative',
    description:
      'Large-scale product annotation quality improvement program for Q4 holiday season, focusing on consistency across 50,000+ product listings',
    industry: 'E-commerce',
    complexity: 'Complex' as const,
    isRealProject: true,
    businessMetrics: {
      timeReduction: '67% (8 hours → 2.5 hours)',
      costSavings: '$2.4M Q4 savings',
      accuracyTarget: '94% (up from 83%)',
      throughputIncrease: '220% (150 → 480 products/day)',
      automationLevel: '67% overall',
    },
    workflow: {
      totalDuration: 150,
      expectedAgents: 12,
      expectedSteps: 8,
      estimatedTime: '2.5 hours per batch',
      accuracy: '94%',
      steps: [
        {
          name: 'Product Data Ingestion',
          type: 'automated',
          duration: 15,
          automationLevel: 95,
          inputs: ['Product images', 'Descriptions', 'Category data'],
          outputs: ['Structured data', 'Quality flags'],
          agents: [{ name: 'Data Processor', type: 'ai', status: 'active' }],
        },
        {
          name: 'Category Classification',
          type: 'ai-assisted',
          duration: 30,
          automationLevel: 85,
          inputs: ['Product data', 'Category guidelines'],
          outputs: ['Primary category', 'Secondary categories', 'Confidence scores'],
          agents: [
            { name: 'Category Classifier', type: 'ai', status: 'active' },
            {
              name: 'Category Reviewer',
              type: 'human',
              status: 'active',
              specialization: 'E-commerce taxonomy',
            },
          ],
        },
        {
          name: 'Quality Assessment',
          type: 'ai-assisted',
          duration: 25,
          automationLevel: 70,
          inputs: ['Classified products', 'Quality rubrics'],
          outputs: ['Quality scores', 'Issue flags', 'Recommendations'],
          agents: [
            { name: 'Quality Validator', type: 'ai', status: 'active' },
            {
              name: 'Senior Annotator',
              type: 'human',
              status: 'active',
              specialization: 'Product quality',
            },
          ],
        },
        {
          name: 'Consistency Review',
          type: 'human-led',
          duration: 40,
          automationLevel: 30,
          inputs: ['Quality assessments', 'Historical data'],
          outputs: ['Final approval', 'Consistency score'],
          agents: [
            { name: 'Consistency Checker', type: 'ai', status: 'active' },
            {
              name: 'Quality Lead',
              type: 'human',
              status: 'active',
              specialization: 'Cross-product consistency',
            },
          ],
          currentTask: 'Reviewing holiday seasonal products',
          queueSize: 156,
        },
        {
          name: 'Final Validation',
          type: 'automated',
          duration: 20,
          automationLevel: 90,
          inputs: ['Approved products', 'Business rules'],
          outputs: ['Published products', 'Quality report'],
          agents: [{ name: 'Publication Validator', type: 'ai', status: 'active' }],
        },
      ],
    },
    extractedSections: {
      workflowSteps: [
        {
          id: 'amazon-step-1',
          title: 'Product Image Quality Standards',
          content:
            'All product images must meet Amazon imaging guidelines with white background, high resolution (1000px minimum), and accurate color representation',
          confidence: 0.95,
          validated: true,
          sourcePage: 12,
        },
        {
          id: 'amazon-step-2',
          title: 'Category Assignment Accuracy',
          content:
            'Products must be assigned to the most specific applicable category with 95% accuracy verified by human review',
          confidence: 0.92,
          validated: true,
          sourcePage: 18,
        },
        {
          id: 'amazon-step-3',
          title: 'Product Title Optimization',
          content:
            'Titles should be clear, descriptive, and follow keyword optimization guidelines while maintaining readability',
          confidence: 0.88,
          validated: true,
          sourcePage: 25,
        },
      ],
      qualityRequirements: [
        {
          id: 'amazon-qual-1',
          title: 'Image Quality Threshold',
          content: 'Minimum 94% accuracy on image quality assessment across all product categories',
          sourcePage: 8,
          guidelineQuote:
            'Images must be clear, well-lit, and accurately represent the product without misleading elements',
        },
        {
          id: 'amazon-qual-2',
          type: 'quality',
          title: 'Category Consistency',
          content: 'Maintain 96% consistency in category assignments across similar products',
          sourcePage: 15,
          confidence: 0.94,
          validated: true,
          guidelineQuote:
            'Similar products should be categorized consistently to ensure proper search functionality',
          rationale: 'Consistent categorization improves search accuracy and customer experience',
        },
      ],
      agentRequirements: [
        {
          id: 'amazon-agent-1',
          type: 'agent',
          title: 'Senior Product Specialist',
          content: 'Quality oversight and edge case handling with expertise in e-commerce and Amazon guidelines',
          sourcePage: 12,
          confidence: 0.93,
          validated: true,
          guidelineQuote: 'Experienced specialists handle complex categorization decisions',
          rationale: 'Senior specialists provide quality oversight for challenging cases',
        },
      ],
      businessRequirements: [
        {
          id: 'amazon-biz-1',
          type: 'requirement',
          title: 'Q4 Delivery Timeline',
          content:
            'All 50,000 products must be processed and live by November 15th for holiday season',
          sourcePage: 40,
          confidence: 0.96,
          validated: true,
          guidelineQuote: 'Holiday season deadlines are critical for revenue',
          rationale: 'Q4 timeline is essential for capturing holiday shopping season',
        },
      ],
    },
    metadata: {
      sourcePage: 156,
      confidence: 0.91,
      textLength: 125000,
      guidelineQuote:
        'Amazon product quality standards ensure customer satisfaction and search accuracy',
      extractionDate: '2024-09-25',
    },
  },
  'ecommerce-3p-consistency': {
    id: 'ecommerce-3p-consistency',
    name: 'E-commerce Company 3P Consistency Evaluation',
    description:
      'Product listing consistency and compliance verification with marketplace standards - Real project data with $33M annual savings',
    industry: 'E-commerce',
    complexity: 'Medium',
    isRealProject: true,

    businessMetrics: {
      timeReduction: '73% (45 min → 15 min)',
      costSavings: '$33M annually',
      accuracyTarget: '96% (up from 87%)',
      throughputIncrease: '180% (127 → 356 products/day)',
      automationLevel: '73% overall',
    },

    workflow: {
      totalDuration: 15,
      expectedAgents: 10,
      expectedSteps: 5,
      estimatedTime: '15 min',
      accuracy: '96%',
      steps: [
        {
          name: 'Data Preparation',
          type: 'processing',
          duration: 2,
          automationLevel: 95,
          agents: [
            { name: 'Document Parser AI', type: 'ai', status: 'active' },
            { name: 'Schema Validator AI', type: 'ai', status: 'active' },
            { name: 'Data Quality Specialist', type: 'human', status: 'idle' },
          ],
          inputs: ['Product listings', 'Consistency guidelines'],
          outputs: ['Structured product data', 'Validation reports'],
          currentTask: 'Processing 1,247 product consistency rules',
          queueSize: 23,
        },
        {
          name: 'Annotation Execution',
          type: 'analysis',
          duration: 8,
          automationLevel: 70,
          agents: [
            { name: 'Consistency Checker AI', type: 'ai', status: 'processing' },
            { name: 'Pattern Matcher AI', type: 'ai', status: 'active' },
            { name: 'Electronics Specialist', type: 'human', status: 'active' },
            { name: 'Customer Experience Reviewer', type: 'human', status: 'processing' },
          ],
          inputs: ['Structured product data'],
          outputs: ['Consistency scores', 'Flagged items'],
          currentTask: 'Checking 847 products against consistency rules',
          queueSize: 67,
        },
        {
          name: 'Quality Control',
          type: 'validation',
          duration: 3,
          automationLevel: 85,
          agents: [
            { name: 'Quality Validator AI', type: 'ai', status: 'active' },
            { name: 'Quality Auditor', type: 'human', status: 'active' },
          ],
          inputs: ['Consistency scores', 'Flagged items'],
          outputs: ['Quality metrics', 'Approved annotations'],
          currentTask: 'Validating 127 flagged consistency issues',
          queueSize: 15,
        },
        {
          name: 'Review & Approval',
          type: 'review',
          duration: 1,
          automationLevel: 60,
          agents: [
            { name: 'Report Generator AI', type: 'ai', status: 'active' },
            { name: 'Compliance Officer', type: 'human', status: 'processing' },
            { name: 'Process Coordinator', type: 'human', status: 'active' },
          ],
          inputs: ['Quality metrics', 'Approved annotations'],
          outputs: ['Summary reports', 'Final approvals'],
          currentTask: 'Reviewing 23 complex edge cases',
          queueSize: 8,
        },
        {
          name: 'Delivery',
          type: 'output',
          duration: 1,
          automationLevel: 80,
          agents: [
            { name: 'Report Generator AI', type: 'ai', status: 'active' },
            { name: 'Process Coordinator', type: 'human', status: 'idle' },
          ],
          inputs: ['Summary reports', 'Final approvals'],
          outputs: ['P0 metrics', 'Quality reports', 'Consistency evaluations'],
          currentTask: 'Formatting deliverables for client',
          queueSize: 2,
        },
      ],
    },

    extractedSections: {
      workflowSteps: [
        {
          id: 'workflow-1',
          type: 'workflow',
          title: 'Data Preparation (2 minutes, 95% automated)',
          content:
            'Parse product listings and validate data structure. AI agents handle routine parsing, humans validate complex cases requiring judgment.',
          sourcePage: 4,
          confidence: 0.94,
          validated: true,
          guidelineQuote:
            'Consistency evaluation requires fact-checkable content such as product specifications',
          rationale: 'Foundation stage ensuring data quality for downstream consistency checks',
        },
        {
          id: 'workflow-2',
          type: 'workflow',
          title: 'Annotation Execution (8 minutes, 70% automated)',
          content:
            'Check product listings against consistency rules. AI identifies patterns, humans review flagged items and edge cases.',
          sourcePage: 6,
          confidence: 0.89,
          validated: true,
          guidelineQuote: 'Evaluate consistency of responses for customer shopping experience',
          rationale: 'Core processing stage where most consistency violations are detected',
        },
        {
          id: 'workflow-3',
          type: 'workflow',
          title: 'Quality Control (3 minutes, 85% automated)',
          content:
            'Validate annotations meet quality thresholds. AI performs automated checks, humans spot-check samples.',
          sourcePage: 8,
          confidence: 0.92,
          validated: true,
          guidelineQuote: 'Quality metrics reporting requires validated consistency scores',
          rationale: 'Quality assurance step ensuring output meets business standards',
        },
        {
          id: 'workflow-4',
          type: 'workflow',
          title: 'Review & Approval (1 minute, 60% automated)',
          content:
            'Final review of flagged cases and batch approval. AI prepares summary reports, humans make final decisions.',
          sourcePage: 10,
          confidence: 0.91,
          validated: true,
          guidelineQuote: 'Offline evaluation and RCA requires human oversight of AI decisions',
          rationale: 'Human oversight ensures complex edge cases are properly handled',
        },
        {
          id: 'workflow-5',
          type: 'workflow',
          title: 'Delivery (1 minute, 80% automated)',
          content:
            'Format and deliver consistency evaluation results. AI handles report generation, humans confirm delivery.',
          sourcePage: 12,
          confidence: 0.9,
          validated: true,
          guidelineQuote: 'Results used for P0 metrics reporting and quality evaluation',
          rationale: 'Final stage ensuring proper formatting and delivery of results',
        },
      ],

      qualityRequirements: [
        {
          id: 'quality-1',
          type: 'quality',
          title: 'Fact-Checkable Content Requirement',
          content:
            'All evaluated content must have verifiable product specifications or information',
          sourcePage: 5,
          confidence: 0.96,
          validated: true,
          guidelineQuote: 'Answer must have fact-checkable content, such as product specification',
          rationale:
            'Fundamental requirement ensuring consistency evaluation is based on verifiable data',
        },
        {
          id: 'quality-2',
          type: 'quality',
          title: 'Customer Experience Focus',
          content: 'Evaluate consistency from customer shopping experience perspective',
          sourcePage: 3,
          confidence: 0.93,
          validated: true,
          guidelineQuote: 'Imagine customer interacting with AI technology for shopping experience',
          rationale: 'Customer-centric approach ensures practical relevance of consistency checks',
        },
        {
          id: 'quality-3',
          type: 'quality',
          title: 'P0 Metrics Compliance',
          content: 'Results must support P0 metrics reporting and quality evaluation requirements',
          sourcePage: 1,
          confidence: 0.91,
          validated: true,
          guidelineQuote: 'Data used for P0 metrics reporting and offline evaluation',
          rationale: 'Business requirement ensuring output supports critical performance metrics',
        },
      ],

      agentRequirements: [
        {
          id: 'agent-1',
          type: 'agent',
          title: 'Document Parser AI',
          content:
            'Extracts and structures product data from listings, handles standard formatting patterns',
          sourcePage: 4,
          confidence: 0.92,
          validated: true,
          guidelineQuote: 'Process product specifications and information from listings',
          rationale: 'Automated parsing handles 95% of standard product data extraction',
        },
        {
          id: 'agent-2',
          type: 'agent',
          title: 'Consistency Checker AI',
          content: 'Validates product information consistency using learned patterns and rules',
          sourcePage: 6,
          confidence: 0.89,
          validated: true,
          guidelineQuote: 'Evaluate consistency of responses for shopping experience',
          rationale: 'Core AI agent that identifies consistency violations automatically',
        },
        {
          id: 'agent-3',
          type: 'agent',
          title: 'Electronics Category Specialist (Human)',
          content: 'Reviews complex electronics products requiring domain expertise and judgment',
          sourcePage: 9,
          confidence: 0.95,
          validated: true,
          guidelineQuote: 'Human oversight required for complex product categories',
          rationale: 'Domain expertise needed for technical product specifications',
        },
        {
          id: 'agent-4',
          type: 'agent',
          title: 'Compliance Officer (Human)',
          content: 'Ensures consistency evaluations meet regulatory and marketplace requirements',
          sourcePage: 11,
          confidence: 0.93,
          validated: true,
          guidelineQuote: 'Compliance with marketplace standards and regulations',
          rationale: 'Legal and regulatory compliance requires human judgment',
        },
      ],

      businessRequirements: [
        {
          id: 'requirement-1',
          type: 'requirement',
          title: 'Processing Capacity: 356 products per day',
          content: 'System must handle 356 products daily (up from 127 manual baseline)',
          sourcePage: 2,
          confidence: 0.94,
          validated: true,
          guidelineQuote: 'Scale evaluation capacity for marketplace volume requirements',
          rationale: 'Business scalability requirement for production deployment',
        },
        {
          id: 'requirement-2',
          type: 'requirement',
          title: 'Cost Reduction: $33M annually',
          content: 'Achieve 73% cost reduction through automation (from $45M to $12M annually)',
          sourcePage: 14,
          confidence: 0.92,
          validated: true,
          guidelineQuote: 'Cost optimization through automated consistency evaluation',
          rationale: 'Financial justification for AI automation investment',
        },
        {
          id: 'requirement-3',
          type: 'requirement',
          title: 'Quality Improvement: 96% accuracy target',
          content: 'Maintain 96% accuracy while increasing speed and reducing costs',
          sourcePage: 8,
          confidence: 0.9,
          validated: true,
          guidelineQuote: 'Quality metrics must meet or exceed manual evaluation standards',
          rationale: 'Quality cannot be compromised for efficiency gains',
        },
      ],
    },

    metadata: {
      sourcePage: 15,
      confidence: 0.92,
      textLength: 13108,
      guidelineQuote:
        '3P Consistency Evaluation SOP provides instructions for AI Trainers to evaluate consistency of responses',
      extractionDate: '2024-09-28',
    },
  },

  // ===== SAMPLE MEDICAL PROJECT =====
  'medical-pneumonia': {
    id: 'medical-pneumonia',
    name: 'Medical Imaging - Pneumonia Detection',
    description:
      'Guidelines for chest X-ray analysis and pneumonia classification with radiology workflow protocols',
    industry: 'Healthcare',
    complexity: 'Complex',
    isRealProject: false,

    businessMetrics: {
      timeReduction: '65% (30 min → 11 min)',
      costSavings: '$18M annually',
      accuracyTarget: '98.5% (clinical grade)',
      throughputIncrease: '150% (85 → 213 scans/day)',
      automationLevel: '68% overall',
    },

    workflow: {
      totalDuration: 18,
      expectedAgents: 4,
      expectedSteps: 6,
      estimatedTime: '15-20 min',
      accuracy: '98.5%',
      steps: [
        {
          name: 'Image Preprocessing',
          type: 'processing',
          duration: 3,
          automationLevel: 95,
          agents: [
            { name: 'DICOM Parser AI', type: 'ai', status: 'active' },
            { name: 'Image Enhancement AI', type: 'ai', status: 'active' },
          ],
          inputs: ['Chest X-ray DICOM files', 'Patient metadata'],
          outputs: ['Normalized images', 'Quality metrics'],
          currentTask: 'Processing 145 X-ray images',
          queueSize: 12,
        },
        {
          name: 'AI Analysis',
          type: 'analysis',
          duration: 8,
          automationLevel: 85,
          agents: [
            { name: 'Pneumonia Detection AI', type: 'ai', status: 'processing' },
            { name: 'Radiologist', type: 'human', status: 'active' },
          ],
          inputs: ['Normalized images'],
          outputs: ['Pneumonia probability scores', 'Region annotations'],
          currentTask: 'Analyzing lung regions for pneumonia indicators',
          queueSize: 23,
        },
      ],
    },

    extractedSections: {
      workflowSteps: [
        {
          id: 'workflow-1',
          type: 'workflow',
          title: 'Image Preprocessing & Quality Check',
          content: 'Validate DICOM format and enhance image quality for analysis',
          sourcePage: 3,
          confidence: 0.92,
          validated: true,
          guidelineQuote: 'All chest X-rays must meet quality standards for pneumonia detection',
          rationale: 'Image quality directly impacts diagnostic accuracy',
        },
      ],
      qualityRequirements: [
        {
          id: 'quality-1',
          type: 'quality',
          title: 'Clinical Grade Accuracy',
          content: 'Minimum 98.5% sensitivity for pneumonia detection',
          sourcePage: 2,
          confidence: 0.96,
          validated: true,
          guidelineQuote: 'Diagnostic accuracy must meet clinical standards',
          rationale: 'Patient safety requires highest accuracy standards',
        },
      ],
      agentRequirements: [
        {
          id: 'agent-1',
          type: 'agent',
          title: 'Pneumonia Detection AI',
          content: 'Deep learning model trained on 100K+ chest X-rays for pneumonia classification',
          sourcePage: 7,
          confidence: 0.89,
          validated: true,
          guidelineQuote: 'AI system must identify pneumonia patterns with high precision',
          rationale: 'Automated detection provides consistent, rapid analysis',
        },
      ],
      businessRequirements: [
        {
          id: 'requirement-1',
          type: 'requirement',
          title: 'Radiologist Workflow Integration',
          content: 'System must integrate seamlessly with existing radiology workflows',
          sourcePage: 12,
          confidence: 0.9,
          validated: true,
          guidelineQuote: 'Technology must enhance, not replace, radiologist expertise',
          rationale: 'Adoption requires minimal workflow disruption',
        },
      ],
    },

    metadata: {
      sourcePage: 25,
      confidence: 0.88,
      textLength: 8945,
      guidelineQuote: 'Pneumonia detection guidelines for AI-assisted chest X-ray analysis',
      extractionDate: '2024-09-15',
    },
  },
};

// ===== UTILITY FUNCTIONS =====

/**
 * Get all available client projects
 */
export const getClientProjects = (): ClientProject[] => {
  return Object.values(CLIENT_PROJECTS);
};

/**
 * Get a specific client project by ID
 */
export const getClientProject = (projectId: string): ClientProject | null => {
  return CLIENT_PROJECTS[projectId] || null;
};

/**
 * Get all real projects (non-demo)
 */
export const getRealProjects = (): ClientProject[] => {
  return Object.values(CLIENT_PROJECTS).filter((project) => project.isRealProject);
};

/**
 * Get all demo projects
 */
export const getDemoProjects = (): ClientProject[] => {
  return Object.values(CLIENT_PROJECTS).filter((project) => !project.isRealProject);
};

/**
 * Convert client project to legacy sample guideline format
 * (for backward compatibility with existing components)
 */
export const toLegacySampleGuideline = (project: ClientProject) => {
  return {
    id: project.id,
    title: project.name,
    description: project.description,
    industry: project.industry,
    complexity: project.complexity,
    expectedAgents: project.workflow.expectedAgents,
    expectedSteps: project.workflow.expectedSteps,
    estimatedTime: project.workflow.estimatedTime,
    accuracy: project.workflow.accuracy,
    isRealProject: project.isRealProject,
    businessMetrics: project.businessMetrics,
  };
};

/**
 * Generate extracted sections data for a project
 * (for use in GuidelinesIntelligence component)
 */
export const generateExtractedSections = (projectId: string) => {
  const project = getClientProject(projectId);
  if (!project) return [];

  const sections = [
    ...project.extractedSections.workflowSteps,
    ...project.extractedSections.qualityRequirements,
    ...project.extractedSections.agentRequirements,
    ...project.extractedSections.businessRequirements,
  ];

  return sections;
};

/**
 * Default project ID for initial load
 */
export const DEFAULT_PROJECT_ID = 'amazon-retail-q4';

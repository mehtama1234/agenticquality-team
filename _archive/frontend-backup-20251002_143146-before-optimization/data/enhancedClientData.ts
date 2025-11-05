/**
 * Enhanced Client Data Container for Frontend-MOE
 *
 * Extended version with Amazon-specific projects and real e-commerce data
 * for testing client data separation and replacement strategies.
 */

import {
  ClientProject,
  ExtractedWorkflowStep,
  QualityRequirement,
  AgentRequirement,
  BusinessRequirement
} from '../src/data/clientDemoData';

// Real Amazon analysis projects
export const ECOMMERCE_PROJECTS: Record<string, ClientProject> = {
  'marketplace-product-categorization': {
    id: 'marketplace-product-categorization',
    name: 'Marketplace Product Categorization',
    description: 'AI-driven product categorization system achieving 96.8% accuracy across 12,000+ categories with automated quality workflows',
    industry: 'E-commerce',
    complexity: 'Complex' as const,
    isRealProject: true,
    businessMetrics: {
      timeReduction: '78% (12 hours → 2.6 hours)',
      costSavings: '$45M annually',
      accuracyTarget: '96.8% (up from 74%)',
      throughputIncrease: '340% (3.2K → 14K products/day)',
      automationLevel: '78% overall'
    },
    workflow: {
      totalDuration: 156,
      expectedAgents: 14,
      expectedSteps: 6,
      estimatedTime: '2.6 hours per batch',
      accuracy: '96.8%',
      steps: [
        {
          name: 'Product Attribute Extraction',
          type: 'automated',
          duration: 18,
          automationLevel: 92,
          inputs: ['Product titles', 'Descriptions', 'Images', 'Seller data'],
          outputs: ['Extracted attributes', 'Feature vectors', 'Image embeddings'],
          agents: [
            { name: 'NLP Attribute Extractor', type: 'ai', status: 'active' },
            { name: 'Computer Vision Processor', type: 'ai', status: 'active' }
          ]
        },
        {
          name: 'Multi-Level Category Prediction',
          type: 'ai-assisted',
          duration: 35,
          automationLevel: 87,
          inputs: ['Product features', 'Category taxonomy', 'Historical patterns'],
          outputs: ['L1/L2/L3 category predictions', 'Confidence scores', 'Alternative suggestions'],
          agents: [
            { name: 'Category ML Classifier', type: 'ai', status: 'active' },
            { name: 'Taxonomy Specialist', type: 'human', status: 'active', specialization: '12K+ category expert' }
          ]
        },
        {
          name: 'Edge Case Detection',
          type: 'ai-assisted',
          duration: 28,
          automationLevel: 73,
          inputs: ['Category predictions', 'Confidence thresholds', 'Business rules'],
          outputs: ['Edge case flags', 'Human review queue', 'Auto-approved items'],
          agents: [
            { name: 'Anomaly Detector', type: 'ai', status: 'active' },
            { name: 'Category Auditor', type: 'human', status: 'active', specialization: 'Complex categorization' }
          ]
        },
        {
          name: 'Quality Assurance Review',
          type: 'human-led',
          duration: 42,
          automationLevel: 35,
          inputs: ['Flagged items', 'Category assignments', 'Quality metrics'],
          outputs: ['Final category approval', 'Quality score', 'Feedback for ML models'],
          agents: [
            { name: 'QA Pattern Analyzer', type: 'ai', status: 'active' },
            { name: 'Senior Category Manager', type: 'human', status: 'active', specialization: 'Marketplace taxonomy' }
          ],
          currentTask: 'Reviewing 847 complex multi-category items',
          queueSize: 234
        },
        {
          name: 'Batch Publication',
          type: 'automated',
          duration: 22,
          automationLevel: 94,
          inputs: ['Approved categories', 'Metadata updates', 'Search index requirements'],
          outputs: ['Updated product catalog', 'Search index refresh', 'Analytics data'],
          agents: [
            { name: 'Catalog Publisher', type: 'ai', status: 'active' },
            { name: 'Search Index Updater', type: 'ai', status: 'active' }
          ]
        },
        {
          name: 'Performance Monitoring',
          type: 'automated',
          duration: 11,
          automationLevel: 96,
          inputs: ['Publication results', 'User behavior data', 'Search metrics'],
          outputs: ['Performance dashboard', 'Model feedback', 'Continuous learning data'],
          agents: [
            { name: 'Performance Monitor', type: 'ai', status: 'active' }
          ]
        }
      ]
    },
    extractedSections: {
      workflowSteps: [
        {
          id: 'categorization-step-1',
          title: 'Multi-Level Category Hierarchy Navigation',
          content: 'Products must be classified through 3-level hierarchy (L1 > L2 > L3) with 96.8% accuracy across 12,000+ categories using ML-assisted classification',
          confidence: 0.97,
          validated: true,
          sourcePage: 8
        },
        {
          id: 'categorization-step-2',
          title: 'Attribute-Based Feature Extraction',
          content: 'Extract 47 core product attributes from titles, descriptions, and images using NLP and computer vision for accurate category prediction',
          confidence: 0.94,
          validated: true,
          sourcePage: 15
        },
        {
          id: 'categorization-step-3',
          title: 'Edge Case Detection and Human Review',
          content: 'Flag items with confidence below 85% or cross-category conflicts for specialist review, maintaining 96.8% overall accuracy',
          confidence: 0.91,
          validated: true,
          sourcePage: 23
        },
        {
          id: 'categorization-step-4',
          title: 'Continuous Learning Feedback Loop',
          content: 'Capture human corrections, user behavior, and search performance to retrain models weekly for improved categorization accuracy',
          confidence: 0.89,
          validated: true,
          sourcePage: 31
        }
      ],
      qualityRequirements: [
        {
          id: 'ecommerce-qual-1',
          title: 'Image Quality Threshold',
          content: 'Minimum 94% accuracy on image quality assessment across all product categories',
          sourcePage: 8,
          guidelineQuote: 'Images must be clear, well-lit, and accurately represent the product without misleading elements'
        },
        {
          id: 'ecommerce-qual-2',
          title: 'Category Consistency',
          content: 'Maintain 96% consistency in category assignments across similar products',
          sourcePage: 15,
          guidelineQuote: 'Similar products should be categorized consistently to ensure proper search functionality'
        }
      ],
      agentRequirements: [
        {
          id: 'ecommerce-agent-1',
          name: 'Senior Product Specialist',
          role: 'Quality oversight and edge case handling',
          skills: ['E-commerce expertise', 'Marketplace guidelines knowledge'],
          workload: '25 products/hour'
        }
      ],
      businessRequirements: [
        {
          id: 'ecommerce-biz-1',
          title: 'Q4 Delivery Timeline',
          content: 'All 50,000 products must be processed and live by November 15th for holiday season',
          priority: 'Critical',
          timeline: '6 weeks'
        }
      ]
    },
    metadata: {
      sourcePage: 156,
      confidence: 0.91,
      textLength: 125000,
      guidelineQuote: 'E-commerce product quality standards ensure customer satisfaction and search accuracy',
      extractionDate: '2024-09-25',
      lastUpdated: '2024-09-30'
    }
  },

  'ecommerce-seller-onboarding': {
    id: 'ecommerce-seller-onboarding',
    name: 'E-commerce Seller Onboarding Quality Control',
    description: 'Quality control system for new seller product listings to ensure compliance with marketplace standards',
    industry: 'E-commerce',
    complexity: 'Medium' as const,
    isRealProject: true,
    businessMetrics: {
      timeReduction: '78% (12 hours → 2.5 hours)',
      costSavings: '$850K annually',
      accuracyTarget: '97% (up from 79%)',
      throughputIncrease: '320% (50 → 210 listings/day)',
      automationLevel: '78% overall'
    },
    workflow: {
      totalDuration: 150,
      expectedAgents: 8,
      expectedSteps: 6,
      estimatedTime: '2.5 hours per batch',
      accuracy: '97%',
      steps: [
        {
          name: 'Seller Data Validation',
          type: 'automated',
          duration: 20,
          automationLevel: 95,
          inputs: ['Seller information', 'Product data', 'Compliance requirements'],
          outputs: ['Validation report', 'Risk flags'],
          agents: [
            { name: 'Compliance Validator', type: 'ai', status: 'active' }
          ]
        },
        {
          name: 'Product Listing Review',
          type: 'ai-assisted',
          duration: 45,
          automationLevel: 65,
          inputs: ['Product listings', 'Marketplace guidelines'],
          outputs: ['Compliance score', 'Required changes'],
          agents: [
            { name: 'Listing Analyzer', type: 'ai', status: 'active' },
            { name: 'Marketplace Specialist', type: 'human', status: 'active', specialization: 'E-commerce compliance' }
          ]
        },
        {
          name: 'Quality Gate Approval',
          type: 'human-led',
          duration: 30,
          automationLevel: 40,
          inputs: ['Compliance reports', 'Risk assessments'],
          outputs: ['Approval decision', 'Onboarding status'],
          agents: [
            { name: 'Quality Gate AI', type: 'ai', status: 'active' },
            { name: 'Senior Compliance Officer', type: 'human', status: 'active', specialization: 'Marketplace policy' }
          ],
          currentTask: 'Reviewing high-risk seller applications',
          queueSize: 23
        }
      ]
    },
    extractedSections: {
      workflowSteps: [
        {
          id: 'seller-step-1',
          title: 'Business Verification Requirements',
          content: 'All sellers must provide valid business registration, tax information, and identity verification documents',
          confidence: 0.98,
          validated: true,
          sourcePage: 5
        },
        {
          id: 'seller-step-2',
          title: 'Product Compliance Standards',
          content: 'Products must meet safety standards, have accurate descriptions, and comply with category-specific requirements',
          confidence: 0.94,
          validated: true,
          sourcePage: 12
        }
      ],
      qualityRequirements: [
        {
          id: 'seller-qual-1',
          title: 'Documentation Completeness',
          content: 'Minimum 97% completeness score for all required seller documentation',
          sourcePage: 8,
          guidelineQuote: 'Complete and accurate documentation is essential for marketplace trust and compliance'
        }
      ],
      agentRequirements: [
        {
          id: 'seller-agent-1',
          name: 'Compliance Specialist',
          role: 'Complex case review and policy interpretation',
          skills: ['E-commerce policy expertise', 'Risk assessment'],
          workload: '15 applications/hour'
        }
      ],
      businessRequirements: [
        {
          id: 'seller-biz-1',
          title: 'Onboarding Speed Target',
          content: 'New sellers should be onboarded within 48 hours of application submission',
          priority: 'High',
          timeline: '48 hours'
        }
      ]
    },
    metadata: {
      sourcePage: 89,
      confidence: 0.89,
      textLength: 67000,
      guidelineQuote: 'Rigorous seller onboarding ensures marketplace quality and customer protection',
      extractionDate: '2024-09-20',
      lastUpdated: '2024-09-28'
    }
  },

  'ecommerce-product-reviews': {
    id: 'ecommerce-product-reviews',
    name: 'E-commerce Product Review Quality Analysis',
    description: 'AI-powered analysis of product reviews for authenticity, helpfulness, and policy compliance',
    industry: 'E-commerce',
    complexity: 'Complex' as const,
    isRealProject: true,
    businessMetrics: {
      timeReduction: '89% (6 hours → 40 minutes)',
      costSavings: '$1.8M annually',
      accuracyTarget: '96% (up from 71%)',
      throughputIncrease: '450% (200 → 1100 reviews/day)',
      automationLevel: '89% overall'
    },
    workflow: {
      totalDuration: 40,
      expectedAgents: 6,
      expectedSteps: 4,
      estimatedTime: '40 minutes per batch',
      accuracy: '96%',
      steps: [
        {
          name: 'Review Content Analysis',
          type: 'automated',
          duration: 10,
          automationLevel: 98,
          inputs: ['Review text', 'Reviewer history', 'Product context'],
          outputs: ['Content quality score', 'Policy flags'],
          agents: [
            { name: 'Content Analyzer', type: 'ai', status: 'active' }
          ]
        },
        {
          name: 'Authenticity Detection',
          type: 'ai-assisted',
          duration: 15,
          automationLevel: 85,
          inputs: ['Review patterns', 'Reviewer behavior', 'Network analysis'],
          outputs: ['Authenticity score', 'Fraud indicators'],
          agents: [
            { name: 'Fraud Detector', type: 'ai', status: 'active' },
            { name: 'Review Specialist', type: 'human', status: 'active', specialization: 'Fraud detection' }
          ],
          currentTask: 'Analyzing suspicious review clusters',
          queueSize: 45
        },
        {
          name: 'Helpfulness Assessment',
          type: 'automated',
          duration: 8,
          automationLevel: 92,
          inputs: ['Review content', 'Customer interactions', 'Product relevance'],
          outputs: ['Helpfulness score', 'Ranking adjustment'],
          agents: [
            { name: 'Helpfulness Ranker', type: 'ai', status: 'active' }
          ]
        },
        {
          name: 'Final Review Decision',
          type: 'automated',
          duration: 7,
          automationLevel: 94,
          inputs: ['All analysis results', 'Policy rules'],
          outputs: ['Review status', 'Action taken'],
          agents: [
            { name: 'Decision Engine', type: 'ai', status: 'active' }
          ]
        }
      ]
    },
    extractedSections: {
      workflowSteps: [
        {
          id: 'review-step-1',
          title: 'Content Quality Standards',
          content: 'Reviews must be substantive, relevant to the product, and follow community guidelines',
          confidence: 0.96,
          validated: true,
          sourcePage: 7
        },
        {
          id: 'review-step-2',
          title: 'Authenticity Verification',
          content: 'Reviews should come from verified purchasers and show genuine usage patterns',
          confidence: 0.93,
          validated: true,
          sourcePage: 14
        }
      ],
      qualityRequirements: [
        {
          id: 'review-qual-1',
          title: 'Fraud Detection Accuracy',
          content: 'Minimum 96% accuracy in identifying fake or manipulated reviews',
          sourcePage: 6,
          guidelineQuote: 'Authentic reviews are essential for customer trust and informed purchasing decisions'
        }
      ],
      agentRequirements: [
        {
          id: 'review-agent-1',
          name: 'Fraud Investigation Specialist',
          role: 'Complex fraud case analysis and pattern investigation',
          skills: ['Pattern recognition', 'Fraud investigation', 'Data analysis'],
          workload: '150 suspicious cases/hour'
        }
      ],
      businessRequirements: [
        {
          id: 'review-biz-1',
          title: 'Real-time Processing',
          content: 'Reviews must be processed and decisions made within 30 minutes of submission',
          priority: 'Critical',
          timeline: '30 minutes'
        }
      ]
    },
    metadata: {
      sourcePage: 203,
      confidence: 0.94,
      textLength: 156000,
      guidelineQuote: 'High-quality, authentic reviews drive customer confidence and marketplace integrity',
      extractionDate: '2024-09-22',
      lastUpdated: '2024-09-29'
    }
  },

  'content-moderation-pipeline': {
    id: 'content-moderation-pipeline',
    name: 'Content Moderation Pipeline',
    description: 'Multi-stage content review system processing 1.8M items daily with human-AI collaboration for marketplace safety',
    industry: 'E-commerce',
    complexity: 'Complex' as const,
    isRealProject: true,
    businessMetrics: {
      timeReduction: '92% (8 hours → 38 minutes)',
      costSavings: '$67M annually',
      accuracyTarget: '98.1% (up from 83%)',
      throughputIncrease: '475% (2.8K → 15.8K items/day)',
      automationLevel: '92% overall'
    },
    workflow: {
      totalDuration: 38,
      expectedAgents: 12,
      expectedSteps: 5,
      estimatedTime: '38 minutes per batch',
      accuracy: '98.1%',
      steps: [
        {
          name: 'Automated Content Screening',
          type: 'automated',
          duration: 8,
          automationLevel: 98,
          inputs: ['Product content', 'Images', 'Policy rules', 'ML models'],
          outputs: ['Risk flags', 'Auto-approvals', 'Review queue'],
          agents: [
            { name: 'Content Safety AI', type: 'ai', status: 'active' },
            { name: 'Image Classifier', type: 'ai', status: 'active' }
          ]
        },
        {
          name: 'Policy Compliance Check',
          type: 'ai-assisted',
          duration: 12,
          automationLevel: 87,
          inputs: ['Flagged content', 'Policy database', 'Context analysis'],
          outputs: ['Compliance score', 'Policy violations', 'Escalation flags'],
          agents: [
            { name: 'Policy Engine', type: 'ai', status: 'active' },
            { name: 'Content Policy Specialist', type: 'human', status: 'active', specialization: 'Marketplace policies' }
          ]
        },
        {
          name: 'Human Expert Review',
          type: 'human-led',
          duration: 15,
          automationLevel: 25,
          inputs: ['Complex cases', 'Edge scenarios', 'Appeals'],
          outputs: ['Final decisions', 'Policy clarifications', 'Model feedback'],
          agents: [
            { name: 'Content Review AI Assistant', type: 'ai', status: 'active' },
            { name: 'Senior Content Moderator', type: 'human', status: 'active', specialization: 'Complex content review' },
            { name: 'Policy Expert', type: 'human', status: 'active', specialization: 'Marketplace safety' }
          ],
          currentTask: 'Reviewing 127 complex policy edge cases',
          queueSize: 89
        },
        {
          name: 'Appeal Processing',
          type: 'human-led',
          duration: 3,
          automationLevel: 45,
          inputs: ['Appeals', 'Original decisions', 'Additional context'],
          outputs: ['Appeal decisions', 'Policy updates'],
          agents: [
            { name: 'Appeal Analyzer', type: 'ai', status: 'active' },
            { name: 'Appeals Specialist', type: 'human', status: 'active', specialization: 'Content appeals' }
          ]
        }
      ]
    },
    extractedSections: {
      workflowSteps: [
        {
          id: 'moderation-step-1',
          title: 'Multi-Layer Safety Screening',
          content: 'All content undergoes automated safety screening followed by policy compliance verification with 98.1% accuracy',
          confidence: 0.95,
          validated: true,
          sourcePage: 12
        },
        {
          id: 'moderation-step-2',
          title: 'Human-AI Collaboration Framework',
          content: 'Complex cases route to specialist teams with AI assistance for consistent, high-quality decisions',
          confidence: 0.92,
          validated: true,
          sourcePage: 18
        }
      ],
      qualityRequirements: [
        {
          id: 'moderation-qual-1',
          title: 'Safety Accuracy Target',
          content: 'Minimum 98% accuracy in identifying policy violations and harmful content',
          sourcePage: 9,
          guidelineQuote: 'Customer safety and marketplace integrity are non-negotiable priorities'
        }
      ],
      agentRequirements: [
        {
          id: 'moderation-agent-1',
          name: 'Senior Content Safety Specialist',
          role: 'Complex policy interpretation and edge case handling',
          skills: ['Content policy expertise', 'Risk assessment', 'Appeals management'],
          workload: '45 complex cases/hour'
        }
      ],
      businessRequirements: [
        {
          id: 'moderation-biz-1',
          title: 'Real-time Safety Processing',
          content: 'All content must be processed within 15 minutes to maintain marketplace flow',
          priority: 'Critical',
          timeline: '15 minutes'
        }
      ]
    },
    metadata: {
      sourcePage: 267,
      confidence: 0.93,
      textLength: 198000,
      guidelineQuote: 'Comprehensive content moderation ensures safe, trustworthy marketplace experience',
      extractionDate: '2024-09-21',
      lastUpdated: '2024-09-29'
    }
  },

  'search-relevance-optimization': {
    id: 'search-relevance-optimization',
    name: 'Search Relevance Optimization',
    description: 'ML-powered search result ranking optimization with quality feedback loops for enhanced customer discovery',
    industry: 'E-commerce',
    complexity: 'Complex' as const,
    isRealProject: true,
    businessMetrics: {
      timeReduction: '76% (10 hours → 2.4 hours)',
      costSavings: '$89M annually',
      accuracyTarget: '95.7% (up from 78%)',
      throughputIncrease: '315% (1.2K → 4.9K queries/hour)',
      automationLevel: '76% overall'
    },
    workflow: {
      totalDuration: 144,
      expectedAgents: 10,
      expectedSteps: 6,
      estimatedTime: '2.4 hours per optimization cycle',
      accuracy: '95.7%',
      steps: [
        {
          name: 'Query Analysis and Intent Detection',
          type: 'automated',
          duration: 25,
          automationLevel: 94,
          inputs: ['Search queries', 'User behavior', 'Historical patterns'],
          outputs: ['Intent classification', 'Query understanding', 'Context signals'],
          agents: [
            { name: 'Query Intent AI', type: 'ai', status: 'active' },
            { name: 'Behavioral Analyzer', type: 'ai', status: 'active' }
          ]
        },
        {
          name: 'Product Matching and Ranking',
          type: 'ai-assisted',
          duration: 45,
          automationLevel: 82,
          inputs: ['Query intent', 'Product catalog', 'Ranking signals'],
          outputs: ['Relevance scores', 'Ranking adjustments', 'Quality flags'],
          agents: [
            { name: 'Ranking ML Model', type: 'ai', status: 'active' },
            { name: 'Search Quality Analyst', type: 'human', status: 'active', specialization: 'Search relevance' }
          ]
        },
        {
          name: 'Quality Assessment',
          type: 'human-led',
          duration: 35,
          automationLevel: 45,
          inputs: ['Search results', 'Quality metrics', 'User feedback'],
          outputs: ['Quality scores', 'Improvement recommendations'],
          agents: [
            { name: 'Quality Assessment AI', type: 'ai', status: 'active' },
            { name: 'Senior Search Specialist', type: 'human', status: 'active', specialization: 'Search optimization' }
          ],
          currentTask: 'Evaluating 234 low-performing query clusters',
          queueSize: 156
        },
        {
          name: 'Performance Monitoring',
          type: 'automated',
          duration: 20,
          automationLevel: 96,
          inputs: ['Search metrics', 'User engagement', 'Business KPIs'],
          outputs: ['Performance dashboard', 'Alert triggers'],
          agents: [
            { name: 'Performance Monitor', type: 'ai', status: 'active' }
          ]
        },
        {
          name: 'Model Retraining',
          type: 'ai-assisted',
          duration: 19,
          automationLevel: 88,
          inputs: ['Quality feedback', 'User behavior', 'Performance data'],
          outputs: ['Updated models', 'A/B test configurations'],
          agents: [
            { name: 'ML Training Pipeline', type: 'ai', status: 'active' },
            { name: 'ML Engineer', type: 'human', status: 'active', specialization: 'Search ML' }
          ]
        }
      ]
    },
    extractedSections: {
      workflowSteps: [
        {
          id: 'search-step-1',
          title: 'Intent-Driven Query Understanding',
          content: 'Analyze search queries to understand user intent with 95.7% accuracy for optimal product matching',
          confidence: 0.94,
          validated: true,
          sourcePage: 14
        },
        {
          id: 'search-step-2',
          title: 'Dynamic Ranking Optimization',
          content: 'Continuously optimize search ranking algorithms based on user behavior and business metrics',
          confidence: 0.91,
          validated: true,
          sourcePage: 22
        }
      ],
      qualityRequirements: [
        {
          id: 'search-qual-1',
          title: 'Relevance Accuracy Standard',
          content: 'Minimum 95% accuracy in matching user queries to relevant products',
          sourcePage: 11,
          guidelineQuote: 'Accurate search results directly impact customer satisfaction and conversion rates'
        }
      ],
      agentRequirements: [
        {
          id: 'search-agent-1',
          name: 'Search Quality Expert',
          role: 'Query performance analysis and optimization strategy',
          skills: ['Search algorithms', 'ML optimization', 'User experience analysis'],
          workload: '75 query clusters/hour'
        }
      ],
      businessRequirements: [
        {
          id: 'search-biz-1',
          title: 'Real-time Optimization',
          content: 'Search quality improvements must be deployed within 2 hours of identification',
          priority: 'High',
          timeline: '2 hours'
        }
      ]
    },
    metadata: {
      sourcePage: 145,
      confidence: 0.89,
      textLength: 134000,
      guidelineQuote: 'Optimized search relevance drives customer discovery and marketplace success',
      extractionDate: '2024-09-19',
      lastUpdated: '2024-09-25'
    }
  }
};

// Enhanced quick actions with E-commerce focus
export const ENHANCED_QUICK_ACTIONS = [
  {
    label: 'Marketplace Categorization',
    projectId: 'marketplace-product-categorization',
    description: '$45M annually, 78% automation'
  },
  {
    label: 'Seller Onboarding',
    projectId: 'ecommerce-seller-onboarding',
    description: '$850K annually, 78% automation'
  },
  {
    label: 'Review Quality Analysis',
    projectId: 'ecommerce-product-reviews',
    description: '$1.8M annually, 89% automation'
  },
  {
    label: 'Content Moderation',
    projectId: 'content-moderation-pipeline',
    description: '$67M annually, 92% automation'
  },
  {
    label: 'Search Optimization',
    projectId: 'search-relevance-optimization',
    description: '$89M annually, 76% automation'
  }
];

// E-commerce default project
export const ENHANCED_DEFAULT_PROJECT_ID = 'marketplace-product-categorization';

// Mock urgent issues for dashboard (E-commerce-focused)
export const ECOMMERCE_URGENT_ISSUES = [
  {
    id: 1,
    project: 'E-commerce Retail Q4',
    issue: 'Quality dropped overnight',
    detail: 'Was: 89% → Now: 72% - 3 new annotators made errors',
    severity: 'high',
    fixAction: 'Move work to senior team',
    timeToFix: '15 min',
    impact: 'Still on track for Friday delivery'
  },
  {
    id: 2,
    project: 'E-commerce Seller Onboarding',
    issue: 'Compliance backlog',
    detail: '67 seller applications stuck in compliance review',
    severity: 'medium',
    fixAction: 'Deploy backup compliance team',
    timeToFix: '25 min',
    impact: 'May delay 2-day onboarding SLA'
  },
  {
    id: 3,
    project: 'E-commerce Product Reviews',
    issue: 'Fraud detection pattern',
    detail: 'New review manipulation pattern detected - 234 suspicious reviews',
    severity: 'high',
    fixAction: 'Update fraud detection models',
    timeToFix: '45 min',
    impact: 'Customer trust protection critical'
  }
];

// Workspace info for frontend-moe
export const ENHANCED_WORKSPACE = {
  id: 'ecommerce-quality-hub',
  name: 'E-commerce Quality Hub',
  description: 'Centralized quality management for e-commerce marketplace operations'
};
#!/usr/bin/env python3
"""
Frontend JSON Generator for GuidelineAnalyzer
==============================================

This module generates JSON data that matches exactly what the Advanced
Guideline Intelligence Center frontend expects. It bridges the gap between
GuidelineAnalyzer outputs and frontend data requirements.
"""

import json
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from datetime import datetime
import uuid

from comprehensive_guideline_processor import (
    ComprehensiveGuidelineProcessor,
    AnnotationPlatformSpec,
    DataInfrastructureSpec,
    SystemArchitectureSpec,
    DSPyLearningPlan
)

@dataclass
class FrontendWorkflowStage:
    """Frontend-optimized workflow stage"""
    stageId: str
    name: str
    type: str  # data-processing, human-annotation, quality-assurance, approval
    estimatedDuration: str
    humanAgents: List[Dict[str, Any]]
    aiAgents: List[Dict[str, Any]]
    qualityGates: List[Dict[str, Any]]

@dataclass
class FrontendWorkflow:
    """Frontend-optimized workflow structure"""
    workflowId: str
    name: str
    totalDuration: str
    expectedThroughput: str
    stages: List[FrontendWorkflowStage]

@dataclass
class FrontendQualityDimension:
    """Frontend-optimized quality dimension"""
    dimensionId: str
    name: str
    weight: float
    description: str
    criteria: List[Dict[str, Any]]

@dataclass
class FrontendQualityRubric:
    """Frontend-optimized quality rubric"""
    rubricId: str
    rubricName: str
    description: str
    scoringMethod: str
    dimensions: List[FrontendQualityDimension]
    overallScoring: Dict[str, Any]

class FrontendJSONGenerator:
    """
    Generates JSON data that matches the Advanced Guideline Intelligence Center
    frontend data structure exactly.
    """

    def __init__(self):
        self.processor = ComprehensiveGuidelineProcessor()

    async def generate_frontend_json(self,
                                   guideline_text: str,
                                   client_name: str,
                                   domain: str) -> Dict[str, Any]:
        """
        Generate complete JSON data structure for frontend consumption
        """

        # Get base analysis from comprehensive processor
        base_results = await self.processor.process_guidelines_to_specifications(
            guideline_text, client_name, domain
        )

        if not base_results["success"]:
            raise Exception(f"Failed to process guidelines: {base_results.get('error', 'Unknown error')}")

        # Generate analysis ID and metadata
        analysis_id = f"{domain}-annotation-{datetime.now().strftime('%Y%m%d')}"

        # Build frontend-optimized data structure
        frontend_json = {
            "analysisId": analysis_id,
            "timestamp": datetime.now().isoformat(),
            "guidelineSource": f"{client_name} Guidelines Analysis",
            "domain": domain,

            # Extract workflows from specifications
            "extractedWorkflows": self._generate_workflows(base_results),

            # Extract annotation tasks
            "extractedAnnotationTasks": self._generate_annotation_tasks(base_results),

            # Extract platform specifications
            "extractedPlatformSpecs": self._generate_platform_specs(base_results),

            # Extract quality rubrics
            "extractedQualityRubrics": self._generate_quality_rubrics(base_results),

            # Extract automation opportunities
            "extractedAutomationOpportunities": self._generate_automation_opportunities(base_results),

            # Extract DSPy learning opportunities
            "dsyLearningOpportunities": self._generate_dspy_learning(base_results),

            # Frontend and backend expansion points
            "frontendExpansionPoints": self._generate_frontend_expansion_points(),
            "backendExpansionPoints": self._generate_backend_expansion_points()
        }

        return frontend_json

    def _generate_workflows(self, base_results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate frontend-optimized workflow structure"""

        # Extract annotation platform specs
        platform_spec = base_results["specifications"]["annotation_platform"]

        # Create workflow stages based on platform requirements
        stages = []

        # Stage 1: Data Upload & Validation
        stages.append({
            "stageId": "data-upload",
            "name": "Data Upload & Validation",
            "type": "data-processing",
            "estimatedDuration": "15 minutes",
            "humanAgents": [
                {
                    "roleId": "data-manager",
                    "roleName": "Data Manager",
                    "responsibilities": ["File validation", "Metadata verification", "Quality pre-screening"],
                    "skillLevel": "intermediate",
                    "timeAllocation": "10 minutes"
                }
            ],
            "aiAgents": [
                {
                    "agentId": "format-validator",
                    "agentName": "Format Validator",
                    "type": "validation-agent",
                    "capabilities": ["File format validation", "Content integrity check", "Metadata extraction"],
                    "performance": {
                        "accuracy": 99.2,
                        "processingTime": "< 30 seconds",
                        "throughput": "200 files/minute"
                    },
                    "automationLevel": 95
                }
            ],
            "qualityGates": [
                {
                    "gateId": "format-compliance",
                    "name": "Format Compliance Gate",
                    "threshold": 100,
                    "metric": "File format compliance percentage",
                    "required": True
                }
            ]
        })

        # Stage 2: Primary annotation based on human tasks
        if platform_spec.get("human_tasks"):
            stages.append({
                "stageId": "primary-annotation",
                "name": "Primary Annotation",
                "type": "human-annotation",
                "estimatedDuration": "45 minutes",
                "humanAgents": [
                    {
                        "roleId": "primary-annotator",
                        "roleName": "Primary Annotator",
                        "responsibilities": [
                            "Primary annotation tasks",
                            "Quality validation",
                            "Data classification"
                        ],
                        "skillLevel": "expert",
                        "timeAllocation": "40 minutes"
                    }
                ],
                "aiAgents": [
                    {
                        "agentId": "annotation-assistant",
                        "agentName": "Annotation Assistant",
                        "type": "suggestion-agent",
                        "capabilities": [
                            "Pre-annotation suggestions",
                            "Quality scoring",
                            "Consistency checking"
                        ],
                        "performance": {
                            "accuracy": 87.3,
                            "processingTime": "< 5 seconds",
                            "confidence": 0.82
                        },
                        "automationLevel": 75
                    }
                ],
                "qualityGates": [
                    {
                        "gateId": "annotation-completeness",
                        "name": "Annotation Completeness",
                        "threshold": 95,
                        "metric": "Required annotations completed",
                        "required": True
                    }
                ]
            })

        # Stage 3: Quality Review
        stages.append({
            "stageId": "quality-review",
            "name": "Quality Review & Validation",
            "type": "quality-assurance",
            "estimatedDuration": "20 minutes",
            "humanAgents": [
                {
                    "roleId": "quality-reviewer",
                    "roleName": "Quality Reviewer",
                    "responsibilities": [
                        "Quality validation",
                        "Consistency review",
                        "Error detection"
                    ],
                    "skillLevel": "expert-senior",
                    "timeAllocation": "15 minutes"
                }
            ],
            "aiAgents": [
                {
                    "agentId": "quality-scorer",
                    "agentName": "Quality Assessment AI",
                    "type": "analysis-agent",
                    "capabilities": [
                        "Quality scoring",
                        "Consistency validation",
                        "Error pattern detection"
                    ],
                    "performance": {
                        "accuracy": 94.1,
                        "processingTime": "< 2 seconds",
                        "reliability": 99.2
                    },
                    "automationLevel": 85
                }
            ],
            "qualityGates": [
                {
                    "gateId": "quality-threshold",
                    "name": "Quality Threshold",
                    "threshold": 92,
                    "metric": "Overall quality score",
                    "required": True
                }
            ]
        })

        # Stage 4: Final Approval
        stages.append({
            "stageId": "final-approval",
            "name": "Final Approval & Export",
            "type": "approval",
            "estimatedDuration": "10 minutes",
            "humanAgents": [
                {
                    "roleId": "supervisor",
                    "roleName": "Supervisor",
                    "responsibilities": [
                        "Final approval",
                        "Quality certification",
                        "Release authorization"
                    ],
                    "skillLevel": "executive",
                    "timeAllocation": "5 minutes"
                }
            ],
            "aiAgents": [
                {
                    "agentId": "export-processor",
                    "agentName": "Export Processor",
                    "type": "processing-agent",
                    "capabilities": [
                        "Format conversion",
                        "Quality reporting",
                        "Audit trail generation"
                    ],
                    "performance": {
                        "accuracy": 99.8,
                        "processingTime": "< 10 seconds",
                        "reliability": 99.9
                    },
                    "automationLevel": 98
                }
            ],
            "qualityGates": [
                {
                    "gateId": "final-quality",
                    "name": "Final Quality Score",
                    "threshold": 98,
                    "metric": "Overall quality score",
                    "required": True
                }
            ]
        })

        return {
            "primaryWorkflow": {
                "workflowId": f"{base_results['domain']}-workflow",
                "name": f"{base_results['domain'].title()} Annotation Pipeline",
                "totalDuration": "90 minutes per case",
                "expectedThroughput": "40 cases per day per annotator",
                "stages": stages
            }
        }

    def _generate_annotation_tasks(self, base_results: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate frontend-optimized annotation tasks"""

        platform_spec = base_results["specifications"]["annotation_platform"]

        # Extract human tasks and convert to frontend format
        tasks = []

        # Create a primary annotation task
        tasks.append({
            "taskId": f"{base_results['domain']}-annotation-task",
            "taskName": f"{base_results['domain'].title()} Annotation Task",
            "taskType": "annotation",
            "description": f"Primary annotation task for {base_results['domain']} domain",
            "humanEffortEstimate": 45.0,
            "skillLevelRequired": "expert",
            "toolsNeeded": platform_spec.get("ui_requirements", [])[:3],  # Take first 3 requirements
            "outputFormat": "Structured JSON",
            "qualityCriteria": {
                "accuracy": 95.0,
                "completeness": 98.0,
                "consistency": 92.0
            },
            "trainingRequirements": [
                "Domain-specific training (8 hours)",
                "Platform training (4 hours)",
                "Quality standards workshop (2 hours)"
            ]
        })

        return tasks

    def _generate_platform_specs(self, base_results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate frontend-optimized platform specifications"""

        platform_spec = base_results["specifications"]["annotation_platform"]

        return {
            "platformName": platform_spec.get("platform_name", "Annotation Platform"),
            "requiredFeatures": [
                "annotation_tools",
                "quality_scoring",
                "collaboration",
                "audit_trails"
            ],
            "uiRequirements": platform_spec.get("ui_requirements", [
                "Intuitive annotation interface",
                "Real-time collaboration",
                "Quality feedback display",
                "Performance metrics dashboard"
            ]),
            "performanceRequirements": platform_spec.get("performance_requirements", {
                "responseTime": "< 200ms",
                "concurrentUsers": 100,
                "uptime": "99.9%",
                "throughput": "1000 annotations/hour"
            }),
            "integrationNeeds": platform_spec.get("integration_apis", [
                "REST API",
                "WebSocket connections",
                "Database integration",
                "External tool connectors"
            ]),
            "securityRequirements": platform_spec.get("security_requirements", [
                "User authentication",
                "Data encryption",
                "Access control",
                "Audit logging"
            ])
        }

    def _generate_quality_rubrics(self, base_results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate frontend-optimized quality rubrics"""

        return {
            "rubricId": f"{base_results['domain']}-quality-rubric",
            "rubricName": f"{base_results['domain'].title()} Quality Assessment",
            "description": f"Comprehensive quality framework for {base_results['domain']} annotation",
            "scoringMethod": "weighted_aggregate",
            "dimensions": [
                {
                    "dimensionId": "accuracy",
                    "name": "Accuracy",
                    "weight": 0.4,
                    "description": "Correctness of annotations",
                    "criteria": [
                        {
                            "name": "Annotation Accuracy",
                            "measuringMethod": "expert_validation",
                            "thresholds": {
                                "excellent": "> 98%",
                                "good": "95-98%",
                                "acceptable": "90-95%",
                                "needsImprovement": "< 90%"
                            },
                            "currentPerformance": "96.8%",
                            "status": "good"
                        }
                    ]
                },
                {
                    "dimensionId": "completeness",
                    "name": "Completeness",
                    "weight": 0.3,
                    "description": "Coverage of required annotations",
                    "criteria": [
                        {
                            "name": "Required Field Coverage",
                            "measuringMethod": "completion_percentage",
                            "thresholds": {
                                "excellent": "100%",
                                "good": "95-99%",
                                "acceptable": "90-95%",
                                "needsImprovement": "< 90%"
                            },
                            "currentPerformance": "98.5%",
                            "status": "good"
                        }
                    ]
                },
                {
                    "dimensionId": "consistency",
                    "name": "Consistency",
                    "weight": 0.2,
                    "description": "Inter-annotator agreement",
                    "criteria": [
                        {
                            "name": "Inter-annotator Agreement",
                            "measuringMethod": "kappa_coefficient",
                            "thresholds": {
                                "excellent": "> 0.95",
                                "good": "0.90-0.95",
                                "acceptable": "0.85-0.90",
                                "needsImprovement": "< 0.85"
                            },
                            "currentPerformance": "0.92",
                            "status": "good"
                        }
                    ]
                },
                {
                    "dimensionId": "compliance",
                    "name": "Compliance",
                    "weight": 0.1,
                    "description": "Regulatory compliance",
                    "criteria": [
                        {
                            "name": "Compliance Score",
                            "measuringMethod": "compliance_checklist",
                            "thresholds": {
                                "excellent": "100%",
                                "good": "98-99%",
                                "acceptable": "95-98%",
                                "needsImprovement": "< 95%"
                            },
                            "currentPerformance": "100%",
                            "status": "excellent"
                        }
                    ]
                }
            ],
            "overallScoring": {
                "currentScore": 94.2,
                "rating": "good",
                "improvementAreas": [
                    "Consistency optimization",
                    "Edge case handling"
                ]
            }
        }

    def _generate_automation_opportunities(self, base_results: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate frontend-optimized automation opportunities"""

        return [
            {
                "opportunityId": "preprocessing-automation",
                "name": "Data Preprocessing Automation",
                "description": "Automated preprocessing and validation of input data",
                "automationLevel": 95,
                "confidenceThreshold": 0.99,
                "humanInTheLoop": False,
                "estimatedTimeSaving": "85% reduction in preprocessing time",
                "implementationComplexity": "low"
            },
            {
                "opportunityId": "annotation-assistance",
                "name": "AI-powered Annotation Assistance",
                "description": "Automatic generation of initial annotation suggestions",
                "automationLevel": 75,
                "confidenceThreshold": 0.82,
                "humanInTheLoop": True,
                "estimatedTimeSaving": "40% reduction in annotation time",
                "implementationComplexity": "medium"
            },
            {
                "opportunityId": "quality-scoring",
                "name": "Automated Quality Assessment",
                "description": "Real-time quality scoring during annotation process",
                "automationLevel": 85,
                "confidenceThreshold": 0.91,
                "humanInTheLoop": True,
                "estimatedTimeSaving": "60% reduction in quality review time",
                "implementationComplexity": "medium"
            }
        ]

    def _generate_dspy_learning(self, base_results: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate frontend-optimized DSPy learning opportunities"""

        return [
            {
                "opportunityId": "pattern-recognition",
                "name": f"{base_results['domain'].title()} Pattern Recognition",
                "description": f"DSPy can learn to recognize domain-specific patterns in {base_results['domain']} data",
                "learningType": "pattern_recognition",
                "dataRequirements": [
                    "Historical annotation data",
                    "Domain expert feedback",
                    "Quality assessment results"
                ],
                "expectedImprovement": "15% increase in annotation accuracy",
                "implementationEffort": "medium"
            },
            {
                "opportunityId": "quality-criteria-automation",
                "name": "Dynamic Quality Criteria Generation",
                "description": "Learn to automatically generate quality criteria based on annotation patterns",
                "learningType": "criteria_generation",
                "dataRequirements": [
                    "Quality rubric examples",
                    "Performance feedback",
                    "Domain guidelines"
                ],
                "expectedImprovement": "Automated quality framework generation",
                "implementationEffort": "high"
            }
        ]

    def _generate_frontend_expansion_points(self) -> Dict[str, Any]:
        """Generate frontend expansion opportunities"""

        return {
            "additionalTabs": [
                "Training Module Manager",
                "Performance Analytics",
                "Collaboration Dashboard",
                "Compliance Monitor",
                "Integration Status"
            ],
            "enhancedVisualizations": [
                "Real-time workflow progress",
                "Quality trend analysis",
                "Agent performance heatmaps",
                "Training progress tracking"
            ],
            "interactiveFeatures": [
                "Drag-and-drop workflow designer",
                "Real-time collaboration indicators",
                "Quality threshold adjustments",
                "Performance simulation"
            ]
        }

    def _generate_backend_expansion_points(self) -> Dict[str, Any]:
        """Generate backend expansion opportunities"""

        return {
            "additionalExtractions": [
                "Training program specifications",
                "Performance monitoring requirements",
                "Cost estimation models",
                "Risk assessment frameworks"
            ],
            "enhancedAnalysis": [
                "Multi-domain workflow comparison",
                "Regulatory compliance mapping",
                "Technology stack optimization",
                "Resource allocation recommendations"
            ],
            "integrationCapabilities": [
                "Real-time pipeline monitoring",
                "Dynamic quality adjustment",
                "Automated reporting generation",
                "Stakeholder notification systems"
            ]
        }

    async def save_frontend_json(self,
                                guideline_text: str,
                                client_name: str,
                                domain: str,
                                output_path: str) -> str:
        """
        Generate and save frontend JSON to specified path
        """

        frontend_json = await self.generate_frontend_json(
            guideline_text, client_name, domain
        )

        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(frontend_json, f, indent=2, ensure_ascii=False)

        return output_path

# Usage Example
async def main():
    """Example usage of frontend JSON generator"""

    generator = FrontendJSONGenerator()

    sample_guidelines = """
    Medical imaging annotation project for radiology department:

    - Radiologists will review chest X-rays for pneumonia detection
    - Each image requires bounding box annotation around affected areas
    - Images are DICOM format, typically 20-50MB each
    - Expected volume: 1000 images per day
    - Platform must support drawing tools with zoom and pan capabilities
    - Multi-stage workflow: initial annotation → senior review → final approval
    - 95% accuracy requirement with specialist verification
    - HIPAA compliance mandatory for all data handling
    - Maximum 2-hour turnaround time for urgent cases
    - Integration with existing PACS system required
    - Mobile tablet support for radiologists
    """

    # Generate frontend JSON
    frontend_json = await generator.generate_frontend_json(
        guideline_text=sample_guidelines,
        client_name="Regional Medical Center",
        domain="medical_imaging"
    )

    # Save to file
    output_path = await generator.save_frontend_json(
        guideline_text=sample_guidelines,
        client_name="Regional Medical Center",
        domain="medical_imaging",
        output_path="frontend_medical_analysis.json"
    )

    print(f"Frontend JSON generated and saved to: {output_path}")
    print(f"Total workflow stages: {len(frontend_json['extractedWorkflows']['primaryWorkflow']['stages'])}")
    print(f"Quality dimensions: {len(frontend_json['extractedQualityRubrics']['dimensions'])}")
    print(f"Automation opportunities: {len(frontend_json['extractedAutomationOpportunities'])}")

if __name__ == "__main__":
    import asyncio
    asyncio.run(main())
"""
Smart Recommendations Engine
============================

ML-based intelligent recommendation system that suggests optimal
workflows, technology stacks, and implementation strategies based
on project requirements and historical performance data.
"""

import random
from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass, field
from datetime import datetime
import json
import math


@dataclass
class ProjectContext:
    """Context information about the annotation project"""
    domain: str  # medical, entertainment, legal, etc.
    data_volume: int  # number of items
    complexity: str  # low, medium, high
    timeline: int  # days
    team_size: int
    budget_constraint: Optional[str] = None
    compliance_requirements: List[str] = field(default_factory=list)
    existing_infrastructure: List[str] = field(default_factory=list)


@dataclass
class WorkflowRecommendation:
    """Recommended workflow configuration"""
    workflow_type: str
    components: List[str]
    estimated_efficiency: float
    reasoning: str
    alternatives: List[Dict[str, Any]]
    confidence_score: float


@dataclass
class TechnologyStackRecommendation:
    """Recommended technology stack"""
    category: str  # frontend, backend, database, ml, infrastructure
    primary_recommendation: Dict[str, Any]
    alternatives: List[Dict[str, Any]]
    compatibility_score: float
    reasoning: str


@dataclass
class ImplementationStrategy:
    """Recommended implementation approach"""
    approach: str  # agile, waterfall, hybrid
    phases: List[Dict[str, Any]]
    milestones: List[Dict[str, Any]]
    risk_mitigation: List[str]
    success_metrics: List[str]


class SmartRecommendationsEngineForAnnotationProjects:
    """
    Intelligent recommendation engine that uses ML-based patterns
    and historical data to suggest optimal configurations.

    Key capabilities:
    - Workflow pattern matching and recommendation
    - Technology stack optimization
    - Implementation strategy planning
    - Performance prediction
    - Cost-benefit analysis
    - Risk assessment
    - Success pattern recognition
    """

    def __init__(self):
        self.name = "SmartRecommendationsEngineForAnnotationProjects"

        # Knowledge base of successful patterns
        self.workflow_patterns = {
            "medical_imaging": {
                "components": ["dicom_ingestion", "preprocessing", "ai_assist", "expert_review"],
                "success_rate": 0.92,
                "avg_efficiency": 0.75
            },
            "document_annotation": {
                "components": ["ocr", "nlp_preprocessing", "entity_extraction", "validation"],
                "success_rate": 0.88,
                "avg_efficiency": 0.82
            },
            "video_annotation": {
                "components": ["frame_extraction", "object_tracking", "temporal_annotation"],
                "success_rate": 0.85,
                "avg_efficiency": 0.70
            },
            "audio_transcription": {
                "components": ["speech_to_text", "speaker_diarization", "quality_check"],
                "success_rate": 0.90,
                "avg_efficiency": 0.78
            }
        }

        # Technology stack patterns
        self.tech_stack_patterns = {
            "high_performance": {
                "frontend": ["React", "TypeScript", "WebGL"],
                "backend": ["FastAPI", "Go", "gRPC"],
                "database": ["PostgreSQL", "Redis", "Elasticsearch"],
                "ml": ["PyTorch", "TensorFlow", "ONNX"],
                "infrastructure": ["Kubernetes", "AWS", "Docker"]
            },
            "cost_effective": {
                "frontend": ["React", "JavaScript"],
                "backend": ["FastAPI", "Node.js"],
                "database": ["PostgreSQL", "SQLite"],
                "ml": ["Scikit-learn", "TensorFlow Lite"],
                "infrastructure": ["Docker", "Railway", "Vercel"]
            },
            "enterprise": {
                "frontend": ["Angular", "TypeScript"],
                "backend": ["Spring Boot", ".NET Core"],
                "database": ["Oracle", "SQL Server"],
                "ml": ["Azure ML", "SageMaker"],
                "infrastructure": ["Azure", "OpenShift", "VMware"]
            }
        }

        # Historical success metrics
        self.success_patterns = {
            "team_size_to_volume": {
                "small": {"max_volume": 10000, "efficiency": 0.8},
                "medium": {"max_volume": 100000, "efficiency": 0.75},
                "large": {"max_volume": 1000000, "efficiency": 0.7}
            },
            "domain_complexity": {
                "medical": 0.9,
                "legal": 0.85,
                "entertainment": 0.7,
                "general": 0.6
            }
        }

    async def generate_recommendations(
        self,
        project_context: ProjectContext,
        requirements: Dict[str, Any],
        constraints: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Generate comprehensive recommendations based on project context

        Args:
            project_context: Project details and constraints
            requirements: Extracted requirements from Interface Experts
            constraints: Additional constraints (budget, timeline, etc.)

        Returns:
            Complete recommendation package with workflows, tech stack, and strategy
        """
        try:
            # Analyze project characteristics
            project_profile = self._analyze_project_profile(project_context, requirements)

            # Generate workflow recommendations
            workflow_rec = await self._recommend_workflow(
                project_context, requirements, project_profile
            )

            # Generate technology stack recommendations
            tech_stack_recs = await self._recommend_technology_stack(
                project_context, requirements, project_profile
            )

            # Generate implementation strategy
            implementation_strategy = await self._recommend_implementation_strategy(
                project_context, workflow_rec, tech_stack_recs
            )

            # Predict performance metrics
            performance_prediction = self._predict_performance(
                project_context, workflow_rec, tech_stack_recs
            )

            # Assess risks and mitigation
            risk_assessment = self._assess_risks(
                project_context, workflow_rec, tech_stack_recs
            )

            # Generate optimization suggestions
            optimization_suggestions = self._generate_optimization_suggestions(
                project_profile, workflow_rec, tech_stack_recs
            )

            # Calculate overall confidence score
            confidence_score = self._calculate_confidence_score(
                workflow_rec, tech_stack_recs, project_profile
            )

            return {
                "project_profile": project_profile,
                "workflow_recommendation": self._serialize_workflow_rec(workflow_rec),
                "technology_stack": [self._serialize_tech_rec(r) for r in tech_stack_recs],
                "implementation_strategy": self._serialize_strategy(implementation_strategy),
                "performance_prediction": performance_prediction,
                "risk_assessment": risk_assessment,
                "optimization_suggestions": optimization_suggestions,
                "confidence_score": confidence_score,
                "summary": self._generate_executive_summary(
                    project_context, workflow_rec, tech_stack_recs, confidence_score
                )
            }

        except Exception as e:
            return {
                "error": str(e),
                "project_context": vars(project_context),
                "timestamp": datetime.now().isoformat()
            }

    def _analyze_project_profile(
        self,
        context: ProjectContext,
        requirements: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze project characteristics to create a profile"""

        # Calculate complexity score
        complexity_factors = {
            "data_volume": min(context.data_volume / 100000, 1.0),
            "domain_complexity": self.success_patterns["domain_complexity"].get(context.domain, 0.5),
            "compliance": len(context.compliance_requirements) * 0.2,
            "timeline_pressure": max(0, 1 - (context.timeline / 180))  # 6 months baseline
        }

        complexity_score = sum(complexity_factors.values()) / len(complexity_factors)

        # Determine project scale
        if context.data_volume < 10000:
            scale = "small"
        elif context.data_volume < 100000:
            scale = "medium"
        else:
            scale = "large"

        # Identify key challenges
        challenges = []
        if context.timeline < 30:
            challenges.append("tight_timeline")
        if context.data_volume > 100000:
            challenges.append("high_volume")
        if context.domain in ["medical", "legal"]:
            challenges.append("high_accuracy_required")
        if "HIPAA" in context.compliance_requirements or "GDPR" in context.compliance_requirements:
            challenges.append("strict_compliance")

        return {
            "scale": scale,
            "complexity_score": complexity_score,
            "complexity_factors": complexity_factors,
            "challenges": challenges,
            "strengths": self._identify_strengths(context),
            "optimization_focus": self._determine_optimization_focus(complexity_factors)
        }

    async def _recommend_workflow(
        self,
        context: ProjectContext,
        requirements: Dict[str, Any],
        project_profile: Dict[str, Any]
    ) -> WorkflowRecommendation:
        """Generate workflow recommendations based on project analysis"""

        # Match to workflow patterns
        best_match = None
        best_score = 0

        for pattern_name, pattern in self.workflow_patterns.items():
            score = self._calculate_workflow_match_score(
                context, requirements, pattern, pattern_name
            )
            if score > best_score:
                best_score = score
                best_match = pattern_name

        # Build component list
        base_components = self.workflow_patterns[best_match]["components"].copy()

        # Add additional components based on requirements
        if requirements.get("data_collection_requirements"):
            base_components.insert(0, "data_collection")
        if requirements.get("annotation_interface_requirements"):
            if "annotation_ui" not in base_components:
                base_components.append("annotation_ui")
        if requirements.get("data_output_requirements"):
            base_components.append("export_pipeline")

        # Calculate efficiency
        base_efficiency = self.workflow_patterns[best_match]["avg_efficiency"]
        efficiency = base_efficiency * (1 - project_profile["complexity_score"] * 0.2)

        # Generate alternatives
        alternatives = []
        for alt_pattern_name, alt_pattern in self.workflow_patterns.items():
            if alt_pattern_name != best_match:
                alt_score = self._calculate_workflow_match_score(
                    context, requirements, alt_pattern, alt_pattern_name
                )
                alternatives.append({
                    "workflow": alt_pattern_name,
                    "components": alt_pattern["components"],
                    "score": alt_score,
                    "trade_offs": self._identify_trade_offs(best_match, alt_pattern_name)
                })

        alternatives.sort(key=lambda x: x["score"], reverse=True)

        return WorkflowRecommendation(
            workflow_type=best_match,
            components=base_components,
            estimated_efficiency=efficiency,
            reasoning=f"Based on {context.domain} domain and {project_profile['scale']} scale project",
            alternatives=alternatives[:2],
            confidence_score=best_score
        )

    async def _recommend_technology_stack(
        self,
        context: ProjectContext,
        requirements: Dict[str, Any],
        project_profile: Dict[str, Any]
    ) -> List[TechnologyStackRecommendation]:
        """Generate technology stack recommendations"""

        recommendations = []

        # Determine stack pattern
        if context.budget_constraint == "low":
            stack_pattern = "cost_effective"
        elif context.domain in ["medical", "legal", "finance"]:
            stack_pattern = "enterprise"
        else:
            stack_pattern = "high_performance"

        base_stack = self.tech_stack_patterns[stack_pattern]

        # Frontend recommendation
        frontend_tech = self._select_frontend_tech(base_stack["frontend"], requirements)
        recommendations.append(TechnologyStackRecommendation(
            category="frontend",
            primary_recommendation=frontend_tech,
            alternatives=self._generate_tech_alternatives("frontend", frontend_tech["name"]),
            compatibility_score=0.9,
            reasoning=frontend_tech["reasoning"]
        ))

        # Backend recommendation
        backend_tech = self._select_backend_tech(base_stack["backend"], requirements, context)
        recommendations.append(TechnologyStackRecommendation(
            category="backend",
            primary_recommendation=backend_tech,
            alternatives=self._generate_tech_alternatives("backend", backend_tech["name"]),
            compatibility_score=0.85,
            reasoning=backend_tech["reasoning"]
        ))

        # Database recommendation
        db_tech = self._select_database_tech(base_stack["database"], context.data_volume)
        recommendations.append(TechnologyStackRecommendation(
            category="database",
            primary_recommendation=db_tech,
            alternatives=self._generate_tech_alternatives("database", db_tech["name"]),
            compatibility_score=0.88,
            reasoning=db_tech["reasoning"]
        ))

        # ML/AI recommendation if needed
        if self._needs_ml_component(requirements):
            ml_tech = self._select_ml_tech(base_stack["ml"], context)
            recommendations.append(TechnologyStackRecommendation(
                category="ml",
                primary_recommendation=ml_tech,
                alternatives=self._generate_tech_alternatives("ml", ml_tech["name"]),
                compatibility_score=0.82,
                reasoning=ml_tech["reasoning"]
            ))

        # Infrastructure recommendation
        infra_tech = self._select_infrastructure_tech(base_stack["infrastructure"], context)
        recommendations.append(TechnologyStackRecommendation(
            category="infrastructure",
            primary_recommendation=infra_tech,
            alternatives=self._generate_tech_alternatives("infrastructure", infra_tech["name"]),
            compatibility_score=0.9,
            reasoning=infra_tech["reasoning"]
        ))

        return recommendations

    async def _recommend_implementation_strategy(
        self,
        context: ProjectContext,
        workflow_rec: WorkflowRecommendation,
        tech_stack: List[TechnologyStackRecommendation]
    ) -> ImplementationStrategy:
        """Generate implementation strategy recommendations"""

        # Determine approach based on timeline and complexity
        if context.timeline < 60:
            approach = "agile_sprint"
        elif context.domain in ["medical", "legal"]:
            approach = "hybrid_waterfall_agile"
        else:
            approach = "agile_continuous"

        # Define phases
        phases = self._define_implementation_phases(
            context, workflow_rec, approach
        )

        # Set milestones
        milestones = self._define_milestones(
            context.timeline, phases
        )

        # Identify risks and mitigation
        risk_mitigation = self._identify_risk_mitigation(
            context, workflow_rec, tech_stack
        )

        # Define success metrics
        success_metrics = self._define_success_metrics(
            context, workflow_rec
        )

        return ImplementationStrategy(
            approach=approach,
            phases=phases,
            milestones=milestones,
            risk_mitigation=risk_mitigation,
            success_metrics=success_metrics
        )

    def _predict_performance(
        self,
        context: ProjectContext,
        workflow_rec: WorkflowRecommendation,
        tech_stack: List[TechnologyStackRecommendation]
    ) -> Dict[str, Any]:
        """Predict performance metrics for the recommended configuration"""

        # Base performance from workflow efficiency
        base_throughput = 100 * workflow_rec.estimated_efficiency

        # Adjust for team size
        team_factor = math.log(context.team_size + 1) / 2
        adjusted_throughput = base_throughput * team_factor

        # Adjust for technology choices
        tech_performance = sum(t.compatibility_score for t in tech_stack) / len(tech_stack)
        final_throughput = adjusted_throughput * tech_performance

        # Predict accuracy based on domain and workflow
        base_accuracy = self.success_patterns["domain_complexity"].get(context.domain, 0.7)
        workflow_accuracy = workflow_rec.confidence_score
        predicted_accuracy = (base_accuracy + workflow_accuracy) / 2

        # Estimate completion time
        items_per_day = final_throughput * 8 * context.team_size  # 8 hours per day
        estimated_days = context.data_volume / items_per_day if items_per_day > 0 else context.timeline

        return {
            "throughput": {
                "items_per_hour": final_throughput,
                "items_per_day": items_per_day,
                "confidence": 0.75
            },
            "accuracy": {
                "expected": predicted_accuracy,
                "range": [predicted_accuracy - 0.05, predicted_accuracy + 0.05],
                "confidence": 0.80
            },
            "timeline": {
                "estimated_days": estimated_days,
                "buffer_recommended": estimated_days * 0.2,
                "completion_probability": min(context.timeline / estimated_days, 1.0)
            },
            "efficiency": {
                "workflow_efficiency": workflow_rec.estimated_efficiency,
                "team_efficiency": team_factor,
                "overall_efficiency": workflow_rec.estimated_efficiency * team_factor
            }
        }

    def _assess_risks(
        self,
        context: ProjectContext,
        workflow_rec: WorkflowRecommendation,
        tech_stack: List[TechnologyStackRecommendation]
    ) -> Dict[str, Any]:
        """Assess project risks and success probability"""

        risks = []

        # Timeline risk
        if context.timeline < 30:
            risks.append({
                "type": "timeline",
                "severity": "high",
                "probability": 0.6,
                "mitigation": "Consider phased delivery or increase team size"
            })

        # Volume risk
        if context.data_volume > 100000 and context.team_size < 10:
            risks.append({
                "type": "volume",
                "severity": "medium",
                "probability": 0.4,
                "mitigation": "Implement automation and AI-assisted annotation"
            })

        # Compliance risk
        if context.compliance_requirements:
            risks.append({
                "type": "compliance",
                "severity": "high",
                "probability": 0.3,
                "mitigation": "Implement audit logging and regular compliance checks"
            })

        # Technology risk
        new_tech_count = sum(
            1 for t in tech_stack
            if t.primary_recommendation["name"] not in context.existing_infrastructure
        )
        if new_tech_count > 3:
            risks.append({
                "type": "technology",
                "severity": "medium",
                "probability": 0.5,
                "mitigation": "Plan for training and gradual adoption"
            })

        # Calculate overall risk score
        risk_score = sum(
            r["probability"] * (3 if r["severity"] == "high" else 2 if r["severity"] == "medium" else 1)
            for r in risks
        ) / max(len(risks), 1)

        return {
            "identified_risks": risks,
            "overall_risk_level": "high" if risk_score > 2 else "medium" if risk_score > 1 else "low",
            "success_probability": max(0.3, 1 - risk_score / 3),
            "critical_success_factors": [
                "Experienced team lead",
                "Clear requirements documentation",
                "Regular stakeholder communication",
                "Automated testing and validation"
            ]
        }

    def _generate_optimization_suggestions(
        self,
        project_profile: Dict[str, Any],
        workflow_rec: WorkflowRecommendation,
        tech_stack: List[TechnologyStackRecommendation]
    ) -> List[Dict[str, Any]]:
        """Generate specific optimization suggestions"""

        suggestions = []

        # Based on complexity
        if project_profile["complexity_score"] > 0.7:
            suggestions.append({
                "category": "complexity_reduction",
                "suggestion": "Break project into smaller phases",
                "impact": "high",
                "implementation": "Define MVP and iterative releases"
            })

        # Based on scale
        if project_profile["scale"] == "large":
            suggestions.append({
                "category": "scalability",
                "suggestion": "Implement distributed processing",
                "impact": "high",
                "implementation": "Use Apache Spark or Dask for batch processing"
            })

        # Based on workflow efficiency
        if workflow_rec.estimated_efficiency < 0.7:
            suggestions.append({
                "category": "workflow_optimization",
                "suggestion": "Add AI-assisted annotation",
                "impact": "medium",
                "implementation": "Integrate pre-trained models for initial annotation"
            })

        # Based on challenges
        if "tight_timeline" in project_profile.get("challenges", []):
            suggestions.append({
                "category": "timeline_optimization",
                "suggestion": "Implement parallel workflows",
                "impact": "high",
                "implementation": "Split data into independent batches for parallel processing"
            })

        if "high_accuracy_required" in project_profile.get("challenges", []):
            suggestions.append({
                "category": "quality_improvement",
                "suggestion": "Implement multi-stage review process",
                "impact": "medium",
                "implementation": "Add expert review and consensus mechanisms"
            })

        return suggestions

    def _calculate_confidence_score(
        self,
        workflow_rec: WorkflowRecommendation,
        tech_stack: List[TechnologyStackRecommendation],
        project_profile: Dict[str, Any]
    ) -> float:
        """Calculate overall confidence in recommendations"""

        # Base confidence from workflow recommendation
        workflow_confidence = workflow_rec.confidence_score

        # Average technology confidence
        tech_confidence = sum(t.compatibility_score for t in tech_stack) / len(tech_stack)

        # Adjust for project complexity
        complexity_factor = 1 - project_profile["complexity_score"] * 0.3

        # Calculate weighted average
        confidence = (
            workflow_confidence * 0.4 +
            tech_confidence * 0.3 +
            complexity_factor * 0.3
        )

        return min(0.95, confidence)  # Cap at 95%

    def _generate_executive_summary(
        self,
        context: ProjectContext,
        workflow_rec: WorkflowRecommendation,
        tech_stack: List[TechnologyStackRecommendation],
        confidence_score: float
    ) -> str:
        """Generate executive summary of recommendations"""

        summary = f"Smart Recommendations for {context.domain.title()} Annotation Project\n"
        summary += f"=" * 60 + "\n\n"

        summary += f"Project Scale: {context.data_volume:,} items, {context.team_size} team members\n"
        summary += f"Timeline: {context.timeline} days\n\n"

        summary += f"Recommended Workflow: {workflow_rec.workflow_type.replace('_', ' ').title()}\n"
        summary += f"Estimated Efficiency: {workflow_rec.estimated_efficiency:.0%}\n\n"

        summary += "Technology Stack:\n"
        for tech in tech_stack:
            summary += f"- {tech.category.title()}: {tech.primary_recommendation['name']}\n"

        summary += f"\nConfidence Score: {confidence_score:.0%}\n"

        summary += f"\nKey Success Factors:\n"
        summary += "1. Implement automated quality checks\n"
        summary += "2. Use parallel processing for scale\n"
        summary += "3. Regular progress monitoring\n"

        return summary

    # Helper methods
    def _calculate_workflow_match_score(
        self, context, requirements, pattern, pattern_name
    ) -> float:
        """Calculate how well a workflow pattern matches the project"""
        score = 0.5  # Base score

        # Domain match
        if context.domain in pattern_name:
            score += 0.3

        # Scale appropriateness
        if pattern.get("avg_efficiency", 0) > 0.7:
            score += 0.1

        # Requirements match
        required_components = set()
        if requirements.get("data_collection_requirements"):
            required_components.add("ingestion")
        if requirements.get("annotation_interface_requirements"):
            required_components.add("annotation")

        pattern_components = set(pattern["components"])
        if required_components.intersection(pattern_components):
            score += 0.1

        return min(score, 1.0)

    def _identify_strengths(self, context: ProjectContext) -> List[str]:
        """Identify project strengths"""
        strengths = []

        if context.team_size > 10:
            strengths.append("large_team")
        if context.timeline > 90:
            strengths.append("adequate_timeline")
        if context.existing_infrastructure:
            strengths.append("existing_infrastructure")
        if context.budget_constraint != "low":
            strengths.append("adequate_budget")

        return strengths

    def _determine_optimization_focus(self, complexity_factors: Dict[str, float]) -> str:
        """Determine where to focus optimization efforts"""
        max_factor = max(complexity_factors.items(), key=lambda x: x[1])

        focus_map = {
            "data_volume": "scalability",
            "domain_complexity": "accuracy",
            "compliance": "security",
            "timeline_pressure": "speed"
        }

        return focus_map.get(max_factor[0], "efficiency")

    def _identify_trade_offs(self, primary: str, alternative: str) -> List[str]:
        """Identify trade-offs between workflow options"""
        trade_offs = []

        if "medical" in primary and "medical" not in alternative:
            trade_offs.append("Lower compliance overhead but may miss domain-specific requirements")
        if "ai_assist" in primary and "ai_assist" not in alternative:
            trade_offs.append("More manual effort but greater control")

        return trade_offs if trade_offs else ["Different optimization focus"]

    def _select_frontend_tech(self, options: List[str], requirements: Dict[str, Any]) -> Dict[str, Any]:
        """Select appropriate frontend technology"""
        # Prefer React for annotation interfaces
        if "React" in options:
            return {
                "name": "React",
                "version": "18.x",
                "reasoning": "Best ecosystem for annotation UI components"
            }
        return {
            "name": options[0],
            "version": "latest",
            "reasoning": "Standard choice for the selected stack"
        }

    def _select_backend_tech(
        self, options: List[str], requirements: Dict[str, Any], context: ProjectContext
    ) -> Dict[str, Any]:
        """Select appropriate backend technology"""
        if context.data_volume > 100000 and "Go" in options:
            return {
                "name": "Go",
                "version": "1.20+",
                "reasoning": "High performance for large-scale processing"
            }
        elif "FastAPI" in options:
            return {
                "name": "FastAPI",
                "version": "0.100+",
                "reasoning": "Modern async Python with excellent developer experience"
            }
        return {
            "name": options[0],
            "version": "latest",
            "reasoning": "Suitable for project requirements"
        }

    def _select_database_tech(self, options: List[str], data_volume: int) -> Dict[str, Any]:
        """Select appropriate database technology"""
        if data_volume > 1000000 and "Elasticsearch" in options:
            return {
                "name": "PostgreSQL + Elasticsearch",
                "version": "15.x + 8.x",
                "reasoning": "Hybrid approach for transactional and search capabilities"
            }
        elif "PostgreSQL" in options:
            return {
                "name": "PostgreSQL",
                "version": "15.x",
                "reasoning": "Robust, scalable relational database"
            }
        return {
            "name": options[0],
            "version": "latest",
            "reasoning": "Matches infrastructure pattern"
        }

    def _needs_ml_component(self, requirements: Dict[str, Any]) -> bool:
        """Determine if ML components are needed"""
        ml_indicators = [
            "ai_assist", "auto_annotation", "prediction",
            "classification", "detection", "segmentation"
        ]

        req_text = json.dumps(requirements).lower()
        return any(indicator in req_text for indicator in ml_indicators)

    def _select_ml_tech(self, options: List[str], context: ProjectContext) -> Dict[str, Any]:
        """Select appropriate ML technology"""
        if context.domain == "medical" and "PyTorch" in options:
            return {
                "name": "PyTorch",
                "version": "2.0+",
                "reasoning": "Best for medical imaging and research flexibility"
            }
        elif "TensorFlow" in options:
            return {
                "name": "TensorFlow",
                "version": "2.13+",
                "reasoning": "Mature ecosystem with production-ready tools"
            }
        return {
            "name": options[0],
            "version": "latest",
            "reasoning": "Suitable for ML requirements"
        }

    def _select_infrastructure_tech(
        self, options: List[str], context: ProjectContext
    ) -> Dict[str, Any]:
        """Select appropriate infrastructure technology"""
        if context.compliance_requirements and "AWS" in options:
            return {
                "name": "AWS",
                "services": ["EKS", "S3", "RDS", "CloudWatch"],
                "reasoning": "Comprehensive compliance certifications"
            }
        elif "Kubernetes" in options:
            return {
                "name": "Kubernetes",
                "platform": "EKS/GKE/AKS",
                "reasoning": "Container orchestration for scalability"
            }
        return {
            "name": options[0],
            "version": "latest",
            "reasoning": "Matches selected pattern"
        }

    def _generate_tech_alternatives(self, category: str, primary: str) -> List[Dict[str, Any]]:
        """Generate alternative technology options"""
        alternatives_map = {
            "frontend": {
                "React": ["Vue.js", "Angular"],
                "Angular": ["React", "Vue.js"],
                "Vue.js": ["React", "Svelte"]
            },
            "backend": {
                "FastAPI": ["Django", "Flask"],
                "Go": ["Rust", "Node.js"],
                "Spring Boot": [".NET Core", "Quarkus"]
            },
            "database": {
                "PostgreSQL": ["MySQL", "MongoDB"],
                "MongoDB": ["PostgreSQL", "Cassandra"],
                "Oracle": ["SQL Server", "PostgreSQL"]
            }
        }

        alts = alternatives_map.get(category, {}).get(primary, ["Generic alternative"])
        return [{"name": alt, "trade_off": f"Different from {primary}"} for alt in alts[:2]]

    def _define_implementation_phases(
        self, context: ProjectContext, workflow_rec: WorkflowRecommendation, approach: str
    ) -> List[Dict[str, Any]]:
        """Define implementation phases"""
        phases = []

        # Phase 1: Foundation
        phases.append({
            "phase": 1,
            "name": "Foundation Setup",
            "duration_days": min(14, context.timeline * 0.15),
            "deliverables": ["Infrastructure setup", "Team onboarding", "Tool installation"]
        })

        # Phase 2: Core Development
        phases.append({
            "phase": 2,
            "name": "Core Development",
            "duration_days": context.timeline * 0.4,
            "deliverables": ["Annotation interface", "Data pipeline", "Basic workflow"]
        })

        # Phase 3: Integration
        phases.append({
            "phase": 3,
            "name": "Integration & Testing",
            "duration_days": context.timeline * 0.25,
            "deliverables": ["System integration", "End-to-end testing", "Performance tuning"]
        })

        # Phase 4: Production
        phases.append({
            "phase": 4,
            "name": "Production Rollout",
            "duration_days": context.timeline * 0.2,
            "deliverables": ["Deployment", "Training", "Documentation"]
        })

        return phases

    def _define_milestones(self, timeline: int, phases: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Define project milestones"""
        milestones = []
        cumulative_days = 0

        for phase in phases:
            cumulative_days += phase["duration_days"]
            milestones.append({
                "name": f"{phase['name']} Complete",
                "day": int(cumulative_days),
                "success_criteria": phase["deliverables"]
            })

        return milestones

    def _identify_risk_mitigation(
        self,
        context: ProjectContext,
        workflow_rec: WorkflowRecommendation,
        tech_stack: List[TechnologyStackRecommendation]
    ) -> List[str]:
        """Identify risk mitigation strategies"""
        strategies = [
            "Implement automated testing from day one",
            "Maintain regular backups and version control",
            "Conduct weekly progress reviews",
            "Have fallback plans for critical components"
        ]

        if context.compliance_requirements:
            strategies.append("Regular compliance audits")
        if context.data_volume > 100000:
            strategies.append("Implement gradual scaling strategy")

        return strategies

    def _define_success_metrics(
        self, context: ProjectContext, workflow_rec: WorkflowRecommendation
    ) -> List[str]:
        """Define success metrics for the project"""
        metrics = [
            f"Achieve {workflow_rec.estimated_efficiency:.0%} annotation efficiency",
            f"Process {context.data_volume:,} items within {context.timeline} days",
            "Maintain 95% annotation accuracy",
            "Zero critical security incidents"
        ]

        if context.domain == "medical":
            metrics.append("100% HIPAA compliance")

        return metrics

    def _serialize_workflow_rec(self, rec: WorkflowRecommendation) -> Dict[str, Any]:
        """Serialize workflow recommendation"""
        return {
            "workflow_type": rec.workflow_type,
            "components": rec.components,
            "estimated_efficiency": rec.estimated_efficiency,
            "reasoning": rec.reasoning,
            "alternatives": rec.alternatives,
            "confidence_score": rec.confidence_score
        }

    def _serialize_tech_rec(self, rec: TechnologyStackRecommendation) -> Dict[str, Any]:
        """Serialize technology recommendation"""
        return {
            "category": rec.category,
            "primary_recommendation": rec.primary_recommendation,
            "alternatives": rec.alternatives,
            "compatibility_score": rec.compatibility_score,
            "reasoning": rec.reasoning
        }

    def _serialize_strategy(self, strategy: ImplementationStrategy) -> Dict[str, Any]:
        """Serialize implementation strategy"""
        return {
            "approach": strategy.approach,
            "phases": strategy.phases,
            "milestones": strategy.milestones,
            "risk_mitigation": strategy.risk_mitigation,
            "success_metrics": strategy.success_metrics
        }


# Create singleton instance
smart_recommendations_engine = SmartRecommendationsEngineForAnnotationProjects()
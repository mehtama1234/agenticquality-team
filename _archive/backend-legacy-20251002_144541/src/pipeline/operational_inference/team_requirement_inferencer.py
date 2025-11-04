#!/usr/bin/env python3
"""
Team Requirement Inference Engine
=================================
Intelligently infers human team requirements from extracted guideline requirements.
Bridges the gap between "what needs to be done" and "who needs to do it".
"""

import sys
from pathlib import Path
from dataclasses import dataclass
from typing import Dict, List, Any, Optional, Tuple
from enum import Enum

# Add path for imports
sys.path.append(str(Path(__file__).parent.parent / "industry_knowledge"))
from annotation_standards_db import (
    AnnotationStandardsDatabase, AnnotationDomain, AccuracyTier,
    TeamStructureStandard, ProductivityStandard
)

@dataclass
class TeamRole:
    """Specific role requirements for annotation project"""
    role_name: str
    count_needed: int
    hourly_rate_range: Tuple[float, float]
    skills_required: List[str]
    responsibilities: List[str]
    experience_level: str
    daily_quota: str
    qa_ratio: float

@dataclass
class QualityProcess:
    """Quality assurance process requirements"""
    process_name: str
    trigger_conditions: List[str]
    responsible_roles: List[str]
    frequency: str
    success_criteria: List[str]
    escalation_procedure: List[str]

@dataclass
class ProjectPhase:
    """Project phase with specific team and process requirements"""
    phase_name: str
    duration_weeks: int
    team_scaling: Dict[str, int]
    volume_target: int
    quality_gates: List[str]
    success_criteria: List[str]

@dataclass
class TeamRequirementPlan:
    """Complete team requirement plan for annotation project"""
    project_summary: Dict[str, Any]
    team_roles: List[TeamRole]
    quality_processes: List[QualityProcess]
    project_phases: List[ProjectPhase]
    resource_estimates: Dict[str, Any]
    risk_factors: List[str]
    operational_procedures: List[str]

class TeamRequirementInferencer:
    """Infers comprehensive team requirements from guideline analysis"""

    def __init__(self):
        self.standards_db = AnnotationStandardsDatabase()

    def infer_team_requirements(self,
                              extracted_requirements: Dict[str, Any],
                              volume_estimate: int = None,
                              timeline_weeks: int = None) -> TeamRequirementPlan:
        """
        Main inference method: Convert extracted requirements to team plan

        Args:
            extracted_requirements: Output from guideline analysis pipeline
            volume_estimate: Estimated number of texts/items to annotate
            timeline_weeks: Project timeline in weeks

        Returns:
            Complete team requirement plan
        """

        print(f"🧠 INFERRING TEAM REQUIREMENTS FROM GUIDELINE ANALYSIS")
        print("=" * 60)

        # Step 1: Analyze extracted requirements
        analysis = self._analyze_requirements(extracted_requirements)

        # Step 2: Infer missing parameters
        if not volume_estimate:
            volume_estimate = self._estimate_volume_from_requirements(extracted_requirements)
        if not timeline_weeks:
            timeline_weeks = self._estimate_timeline_from_complexity(analysis["complexity"])

        print(f"📋 Project Parameters:")
        print(f"  • Domain: {analysis['domain'].value}")
        print(f"  • Accuracy Tier: {analysis['accuracy_tier'].value}")
        print(f"  • Volume: {volume_estimate:,} items")
        print(f"  • Timeline: {timeline_weeks} weeks")
        print(f"  • Complexity: {analysis['complexity']}")

        # Step 3: Generate team structure
        team_roles = self._generate_team_roles(analysis, volume_estimate, timeline_weeks)

        # Step 4: Design quality processes
        quality_processes = self._design_quality_processes(analysis, team_roles)

        # Step 5: Plan project phases
        project_phases = self._plan_project_phases(analysis, volume_estimate, timeline_weeks)

        # Step 6: Calculate resource estimates
        resource_estimates = self._calculate_resource_estimates(team_roles, timeline_weeks, analysis["domain"])

        # Step 7: Identify risks and procedures
        risk_factors = self._identify_risk_factors(analysis, team_roles, timeline_weeks)
        operational_procedures = self._design_operational_procedures(analysis, team_roles)

        return TeamRequirementPlan(
            project_summary={
                "domain": analysis["domain"].value,
                "accuracy_tier": analysis["accuracy_tier"].value,
                "volume": volume_estimate,
                "timeline_weeks": timeline_weeks,
                "complexity_score": analysis["complexity"]
            },
            team_roles=team_roles,
            quality_processes=quality_processes,
            project_phases=project_phases,
            resource_estimates=resource_estimates,
            risk_factors=risk_factors,
            operational_procedures=operational_procedures
        )

    def _analyze_requirements(self, requirements: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze extracted requirements to determine project characteristics"""

        # Infer domain
        domain = self.standards_db.infer_domain_from_requirements(requirements)

        # Extract accuracy targets
        accuracy_targets = []
        import re

        # Look for percentage values in all requirement text
        full_text = str(requirements)
        matches = re.findall(r'(\d+)%', full_text)
        accuracy_targets.extend([float(m)/100 for m in matches])

        # If no percentages found, look for common accuracy indicators
        if not accuracy_targets:
            if "95%" in full_text or "95" in full_text:
                accuracy_targets.append(0.95)
            if "70%" in full_text or "70" in full_text:
                accuracy_targets.append(0.70)

        # Default if still nothing found
        if not accuracy_targets:
            accuracy_targets = [0.95]  # Default high accuracy

        # Determine accuracy tier
        max_accuracy = max(accuracy_targets)
        accuracy_tier = self.standards_db.classify_accuracy_tier(max_accuracy)

        # Assess complexity
        complexity_indicators = [
            "character" in str(requirements).lower(),  # Character-level precision
            "multi" in str(requirements).lower(),      # Multi-pass workflow
            "agreement" in str(requirements).lower(),  # Inter-annotator agreement
            len(accuracy_targets) > 2,                 # Multiple quality dimensions
            max_accuracy > 0.95 if accuracy_targets else False  # High accuracy target
        ]
        complexity_score = sum(complexity_indicators)

        return {
            "domain": domain,
            "accuracy_tier": accuracy_tier,
            "accuracy_targets": accuracy_targets,
            "complexity": complexity_score,
            "has_multi_pass": "multi" in str(requirements).lower(),
            "has_character_precision": "character" in str(requirements).lower(),
            "has_agreement_requirements": "agreement" in str(requirements).lower()
        }

    def _estimate_volume_from_requirements(self, requirements: Dict[str, Any]) -> int:
        """Estimate annotation volume from requirement context"""

        # Look for volume indicators in text
        import re
        text_content = str(requirements).lower()

        # Common volume patterns
        volume_patterns = [
            r'(\d+)k?\s*(?:texts|items|examples|samples)',
            r'(\d+),(\d+)\s*(?:texts|items)',
            r'(?:annotate|process)\s*(\d+)',
        ]

        volumes = []
        for pattern in volume_patterns:
            matches = re.findall(pattern, text_content)
            for match in matches:
                if isinstance(match, tuple):
                    # Handle comma-separated numbers like "10,000"
                    volume = int(''.join(match))
                else:
                    volume = int(match)
                    if 'k' in text_content[text_content.find(match):text_content.find(match)+10]:
                        volume *= 1000
                volumes.append(volume)

        if volumes:
            return max(volumes)  # Use largest mentioned volume

        # Default estimates based on domain complexity
        return 5000  # Conservative default

    def _estimate_timeline_from_complexity(self, complexity_score: int) -> int:
        """Estimate project timeline based on complexity"""

        base_weeks = 8
        complexity_multiplier = 1 + (complexity_score * 0.5)
        return min(int(base_weeks * complexity_multiplier), 24)  # Cap at 24 weeks

    def _generate_team_roles(self, analysis: Dict[str, Any], volume: int, timeline_weeks: int) -> List[TeamRole]:
        """Generate specific team role requirements"""

        domain = analysis["domain"]
        accuracy_tier = analysis["accuracy_tier"]

        # Get base team size estimate
        team_estimate = self.standards_db.estimate_team_size(volume, timeline_weeks, domain, accuracy_tier)
        compensation = self.standards_db.get_compensation_standards(domain)
        productivity = self.standards_db.get_productivity_for_accuracy(domain, accuracy_tier)

        roles = []

        # Primary Annotators
        annotator_skills = ["reading_comprehension", "attention_to_detail", "guideline_following"]
        if analysis["has_character_precision"]:
            annotator_skills.append("character_level_precision")
        if domain == AnnotationDomain.PII_ANNOTATION:
            annotator_skills.extend(["privacy_awareness", "data_sensitivity"])

        roles.append(TeamRole(
            role_name="Primary Annotator",
            count_needed=team_estimate["annotators"],
            hourly_rate_range=compensation.junior_annotator_hourly,
            skills_required=annotator_skills,
            responsibilities=[
                "Annotate texts according to guidelines",
                "Maintain accuracy targets",
                "Follow multi-pass workflow if required",
                "Escalate edge cases to QA"
            ],
            experience_level="Entry to Mid-level",
            daily_quota=f"{productivity.texts_per_hour_range[0]*6}-{productivity.texts_per_hour_range[1]*6} texts/day",
            qa_ratio=productivity.qa_review_ratio
        ))

        # QA Reviewers
        qa_skills = ["quality_assessment", "statistical_analysis", "feedback_delivery"]
        if analysis["has_agreement_requirements"]:
            qa_skills.append("inter_annotator_agreement_analysis")

        roles.append(TeamRole(
            role_name="QA Reviewer",
            count_needed=team_estimate["qa_reviewers"],
            hourly_rate_range=compensation.qa_reviewer_hourly,
            skills_required=qa_skills,
            responsibilities=[
                f"Review {productivity.qa_review_ratio*100:.0f}% of annotation work",
                "Provide quality feedback to annotators",
                "Track quality metrics and trends",
                "Escalate systemic issues"
            ],
            experience_level="Mid to Senior level",
            daily_quota=f"Review {int(productivity.texts_per_hour_range[0]*6*team_estimate['annotators']*productivity.qa_review_ratio)} texts/day",
            qa_ratio=0.0  # QA doesn't need QA
        ))

        # Team Lead
        if team_estimate["team_leads"] > 0:
            roles.append(TeamRole(
                role_name="Team Lead",
                count_needed=team_estimate["team_leads"],
                hourly_rate_range=compensation.team_lead_hourly,
                skills_required=["project_management", "team_coordination", "quality_oversight", "client_communication"],
                responsibilities=[
                    "Coordinate daily team activities",
                    "Handle client communication",
                    "Resolve complex edge cases",
                    "Manage phase transitions"
                ],
                experience_level="Senior level",
                daily_quota="Management and coordination",
                qa_ratio=0.0
            ))

        # Senior QA (if needed)
        if team_estimate["senior_qa"] > 0:
            roles.append(TeamRole(
                role_name="Senior QA Validator",
                count_needed=team_estimate["senior_qa"],
                hourly_rate_range=(compensation.team_lead_hourly[0]*1.1, compensation.team_lead_hourly[1]*1.2),
                skills_required=["advanced_quality_analysis", "statistical_validation", "process_design", "final_approval"],
                responsibilities=[
                    "Final quality sign-off for phases",
                    "Design quality improvement processes",
                    "Handle escalated quality issues",
                    "Client quality reporting"
                ],
                experience_level="Senior/Expert level",
                daily_quota="Quality oversight and reporting",
                qa_ratio=0.0
            ))

        return roles

    def _design_quality_processes(self, analysis: Dict[str, Any], team_roles: List[TeamRole]) -> List[QualityProcess]:
        """Design quality assurance processes based on requirements"""

        processes = []

        # Real-time Quality Monitoring
        processes.append(QualityProcess(
            process_name="Real-time Quality Monitoring",
            trigger_conditions=["continuous_during_annotation"],
            responsible_roles=["QA Reviewer", "Team Lead"],
            frequency="Daily dashboard updates",
            success_criteria=[f"Maintain {target}% accuracy" for target in analysis["accuracy_targets"]],
            escalation_procedure=["Alert if below threshold", "Immediate retraining", "Process review"]
        ))

        # Inter-annotator Agreement (if multi-pass)
        if analysis["has_multi_pass"] or analysis["has_agreement_requirements"]:
            processes.append(QualityProcess(
                process_name="Inter-annotator Agreement Tracking",
                trigger_conditions=["multi_pass_annotation_completed"],
                responsible_roles=["QA Reviewer", "Senior QA Validator"],
                frequency="Weekly agreement analysis",
                success_criteria=["85%+ inter-annotator agreement", "Consensus resolution for disagreements"],
                escalation_procedure=["Guideline clarification", "Additional training", "Expert adjudication"]
            ))

        # Phase Transition Quality Gates
        processes.append(QualityProcess(
            process_name="Phase Transition Quality Gates",
            trigger_conditions=["end_of_pilot", "end_of_benchmark"],
            responsible_roles=["Senior QA Validator", "Team Lead"],
            frequency="End of each phase",
            success_criteria=["Statistical confidence achieved", "Quality targets met", "Process stability confirmed"],
            escalation_procedure=["Phase extension", "Process refinement", "Team restructuring"]
        ))

        # Edge Case Escalation
        processes.append(QualityProcess(
            process_name="Edge Case Escalation",
            trigger_conditions=["annotator_uncertainty", "guideline_ambiguity"],
            responsible_roles=["Team Lead", "Senior QA Validator"],
            frequency="As needed",
            success_criteria=["Edge case resolution within 24 hours", "Guideline updates documented"],
            escalation_procedure=["Document edge case", "Client consultation", "Guideline amendment"]
        ))

        return processes

    def _plan_project_phases(self, analysis: Dict[str, Any], volume: int, timeline_weeks: int) -> List[ProjectPhase]:
        """Plan project phases with team scaling and quality gates"""

        phases = []

        # Pilot Phase (5-10% of timeline, 1-3% of volume)
        pilot_duration = max(1, timeline_weeks // 10)
        pilot_volume = max(100, volume // 50)

        phases.append(ProjectPhase(
            phase_name="Pilot",
            duration_weeks=pilot_duration,
            team_scaling={"annotators": 2, "qa_reviewers": 1, "team_leads": 1},
            volume_target=pilot_volume,
            quality_gates=["Process validation", "Guideline clarity confirmation"],
            success_criteria=[
                f"Achieve {min(analysis['accuracy_targets'])}% accuracy on pilot data",
                "Process workflow validated",
                "Edge cases identified and documented"
            ]
        ))

        # Benchmark Phase (15-25% of timeline, 10-20% of volume)
        benchmark_duration = max(2, timeline_weeks // 5)
        benchmark_volume = max(1000, volume // 10)

        phases.append(ProjectPhase(
            phase_name="Benchmark",
            duration_weeks=benchmark_duration,
            team_scaling={"annotators": 5, "qa_reviewers": 1, "team_leads": 1},
            volume_target=benchmark_volume,
            quality_gates=["Statistical confidence", "Inter-annotator agreement validation"],
            success_criteria=[
                f"Achieve {max(analysis['accuracy_targets'])}% accuracy consistently",
                "Inter-annotator agreement >85%",
                "Quality process effectiveness confirmed"
            ]
        ))

        # Production Phase (remaining timeline and volume)
        production_duration = timeline_weeks - pilot_duration - benchmark_duration
        production_volume = volume - pilot_volume - benchmark_volume

        phases.append(ProjectPhase(
            phase_name="Production",
            duration_weeks=production_duration,
            team_scaling={"annotators": 15, "qa_reviewers": 3, "team_leads": 1, "senior_qa": 1},
            volume_target=production_volume,
            quality_gates=["Continuous quality monitoring", "Final quality validation"],
            success_criteria=[
                "Maintain quality standards throughout production",
                "Complete volume target on schedule",
                "Deliver training-ready dataset"
            ]
        ))

        return phases

    def _calculate_resource_estimates(self, team_roles: List[TeamRole], timeline_weeks: int, domain: AnnotationDomain) -> Dict[str, Any]:
        """Calculate comprehensive resource estimates"""

        # Calculate team composition for cost estimation
        team_composition = {}
        for role in team_roles:
            if "annotator" in role.role_name.lower():
                team_composition["annotators"] = role.count_needed
            elif "qa" in role.role_name.lower() and "senior" not in role.role_name.lower():
                team_composition["qa_reviewers"] = role.count_needed
            elif "lead" in role.role_name.lower():
                team_composition["team_leads"] = role.count_needed
            elif "senior" in role.role_name.lower():
                team_composition["senior_qa"] = role.count_needed

        # Get cost estimates
        cost_estimates = self.standards_db.estimate_project_cost(team_composition, timeline_weeks, domain)

        # Add tool and infrastructure estimates
        tool_costs = {
            "annotation_platform": 500 * timeline_weeks,  # Platform licensing
            "quality_dashboards": 200 * timeline_weeks,   # Monitoring tools
            "training_materials": 2000,                   # One-time training cost
            "infrastructure": 300 * timeline_weeks        # Cloud/infrastructure
        }

        total_tool_cost = sum(tool_costs.values())

        return {
            "team_costs": cost_estimates,
            "tool_costs": tool_costs,
            "total_project_cost": cost_estimates["total_cost"] + total_tool_cost,
            "cost_breakdown": {
                "personnel": cost_estimates["total_cost"],
                "tools_infrastructure": total_tool_cost
            },
            "weekly_burn_rate": (cost_estimates["total_cost"] + total_tool_cost) / timeline_weeks
        }

    def _identify_risk_factors(self, analysis: Dict[str, Any], team_roles: List[TeamRole], timeline_weeks: int) -> List[str]:
        """Identify potential project risks"""

        risks = []

        # Accuracy-related risks
        if analysis["accuracy_tier"] in [AccuracyTier.HIGH, AccuracyTier.CRITICAL]:
            risks.append("High accuracy requirements may slow annotation speed")
            risks.append("Extended training period needed for accuracy targets")

        # Complexity risks
        if analysis["complexity"] >= 3:
            risks.append("High complexity may lead to annotator confusion")
            risks.append("Extended learning curve for domain-specific requirements")

        # Character precision risks
        if analysis["has_character_precision"]:
            risks.append("Character-level precision requires specialized tooling")
            risks.append("Higher error rates in character positioning")

        # Team size risks
        total_team = sum(role.count_needed for role in team_roles)
        if total_team > 20:
            risks.append("Large team coordination challenges")
            risks.append("Communication overhead with distributed teams")

        # Timeline risks
        if timeline_weeks < 8:
            risks.append("Compressed timeline may impact quality")
            risks.append("Limited time for process refinement")

        # Multi-pass workflow risks
        if analysis["has_multi_pass"]:
            risks.append("Coordination complexity with multi-pass annotation")
            risks.append("Disagreement resolution may create bottlenecks")

        return risks

    def _design_operational_procedures(self, analysis: Dict[str, Any], team_roles: List[TeamRole]) -> List[str]:
        """Design operational procedures for project execution"""

        procedures = []

        # Daily operations
        procedures.extend([
            "Daily quality dashboard monitoring",
            "Morning team standup meetings",
            "Real-time annotation progress tracking",
            "End-of-day quality reports"
        ])

        # Quality procedures
        procedures.extend([
            "Random sampling for QA review",
            "Weekly quality trend analysis",
            "Monthly team performance reviews",
            "Edge case documentation and resolution"
        ])

        # Communication procedures
        procedures.extend([
            "Weekly client status updates",
            "Bi-weekly team feedback sessions",
            "Monthly guideline review meetings",
            "Escalation path for complex issues"
        ])

        # Phase-specific procedures
        procedures.extend([
            "Phase transition quality gate reviews",
            "Statistical confidence validation",
            "Process improvement implementation",
            "Final deliverable quality validation"
        ])

        return procedures


# Test function
def test_team_inferencer():
    """Test the team requirement inference engine"""

    # Sample extracted requirements (similar to Amazon PII)
    sample_requirements = {
        "quality_requirements": {
            "naturalness": {"threshold": "70%", "measurement": "num no issue / total"},
            "clarity": {"threshold": "95%", "measurement": "num no issue / total"},
            "accuracy": {"threshold": "95%", "measurement": "character-level precision"}
        },
        "technical_specs": {
            "positioning": "zero-indexed character spans",
            "format": "pii_start, pii_end, pii_text, pii_type"
        },
        "workflow": {
            "annotation_passes": "3 independent passes",
            "agreement": "inter-annotator agreement required"
        },
        "domain_indicators": ["pii", "privacy", "character-level", "redaction"]
    }

    inferencer = TeamRequirementInferencer()

    plan = inferencer.infer_team_requirements(
        extracted_requirements=sample_requirements,
        volume_estimate=10000,
        timeline_weeks=12
    )

    print(f"\n📋 TEAM REQUIREMENT PLAN:")
    print(f"  Domain: {plan.project_summary['domain']}")
    print(f"  Volume: {plan.project_summary['volume']:,} items")
    print(f"  Timeline: {plan.project_summary['timeline_weeks']} weeks")

    print(f"\n👥 TEAM ROLES:")
    for role in plan.team_roles:
        print(f"  • {role.role_name}: {role.count_needed} people")
        print(f"    Rate: ${role.hourly_rate_range[0]}-{role.hourly_rate_range[1]}/hour")
        print(f"    Quota: {role.daily_quota}")

    print(f"\n💰 COST ESTIMATES:")
    print(f"  Total Project Cost: ${plan.resource_estimates['total_project_cost']:,.2f}")
    print(f"  Weekly Burn Rate: ${plan.resource_estimates['weekly_burn_rate']:,.2f}")

    print(f"\n⚠️  RISK FACTORS:")
    for risk in plan.risk_factors[:3]:
        print(f"  • {risk}")

    return plan

if __name__ == "__main__":
    test_team_inferencer()
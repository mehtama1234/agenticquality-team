"""
Compliance Validation Agent - Quality Automation Expert
======================================================

Checks adherence to standards (medical, legal, financial, etc.).
Validates regulatory requirements and ensures industry best practices.

From backend-moe MASTER_DEVELOPMENT_PLAN.md:
- Week 3-4: Quality Automation Agents
- 2.2 Compliance Validation Agent

Enhanced with contract compliance and cross-project learning.
"""

from typing import Dict, Any, List, Optional, Tuple, Set
from dataclasses import dataclass
import re
import json
from datetime import datetime
from enum import Enum
import asyncio

from ..contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..reasoning.meta_reasoning import MetaReasoningEngine, ReasoningTracker


class ComplianceLevel(Enum):
    """Levels of compliance requirements"""
    CRITICAL = "critical"  # Must pass, blocking
    HIGH = "high"         # Should pass, review required
    MEDIUM = "medium"     # Best practice, warning
    LOW = "low"          # Recommendation only


class ComplianceFramework(Enum):
    """Supported compliance frameworks"""
    HIPAA = "hipaa"              # Healthcare
    GDPR = "gdpr"                # Data privacy
    SOX = "sox"                  # Financial (Sarbanes-Oxley)
    FDA = "fda"                  # Medical devices/drugs
    ISO_27001 = "iso_27001"      # Information security
    PCI_DSS = "pci_dss"          # Payment card industry
    LEGAL_CITATION = "legal_citation"  # Legal document standards
    GENERAL = "general"          # General best practices


@dataclass
class ComplianceRule:
    """Individual compliance rule"""
    rule_id: str
    framework: ComplianceFramework
    rule_name: str
    description: str
    requirement_text: str
    compliance_level: ComplianceLevel
    validation_method: str  # pattern_match, field_check, expert_review
    patterns: List[str]
    exceptions: List[str]
    remediation_steps: List[str]
    confidence: float


@dataclass
class ComplianceViolation:
    """Detected compliance violation"""
    violation_id: str
    rule_violated: ComplianceRule
    violation_description: str
    location: str  # Where in content
    severity: ComplianceLevel
    evidence: List[str]
    suggested_fix: str
    blocking: bool
    confidence: float


@dataclass
class ComplianceValidationResult:
    """Complete compliance validation result"""
    content_id: str
    domain: str
    frameworks_checked: List[ComplianceFramework]
    rules_evaluated: List[ComplianceRule]
    violations_found: List[ComplianceViolation]
    compliance_score: float
    overall_status: str  # compliant, non_compliant, needs_review
    recommendations: List[str]
    success: bool


class ComplianceValidationAgentForRegulatoryStandards(AgentContract):
    """
    Compliance Validation Agent - Ensures regulatory and industry standard compliance

    This agent validates content against various compliance frameworks:
    - Healthcare: HIPAA compliance for medical content
    - Privacy: GDPR compliance for data handling
    - Financial: SOX and financial industry standards
    - Legal: Legal citation and document standards
    - Security: ISO 27001 and security best practices
    - General: Industry best practices

    Part of Quality Automation Agents cluster in backend-moe architecture.
    """

    def __init__(self):
        super().__init__()
        self.agent_type = "Compliance_Validation_Agent"
        self.capabilities = [
            "regulatory_compliance_checking",
            "industry_standards_validation",
            "privacy_compliance_verification",
            "security_standards_validation",
            "legal_compliance_checking",
            "multi_framework_validation"
        ]
        self.input_types = ["content_document", "annotation_data", "compliance_specification"]
        self.output_types = ["compliance_report", "violation_analysis", "remediation_recommendations"]

        # Compliance rules by framework
        self.compliance_rules = {
            ComplianceFramework.HIPAA: [
                {
                    "rule_name": "PHI Protection",
                    "description": "Protected Health Information must be properly handled",
                    "patterns": [r"patient.*name", r"medical.*record.*number", r"social.*security", r"date.*of.*birth"],
                    "level": ComplianceLevel.CRITICAL,
                    "validation": "pattern_check",
                    "remediation": ["Remove or anonymize PHI", "Use patient identifiers instead"]
                },
                {
                    "rule_name": "Minimum Necessary Standard",
                    "description": "Only minimum necessary PHI should be disclosed",
                    "patterns": [r"disclose.*all", r"share.*complete.*record"],
                    "level": ComplianceLevel.HIGH,
                    "validation": "context_analysis",
                    "remediation": ["Limit disclosure to minimum necessary", "Review disclosure requirements"]
                },
                {
                    "rule_name": "Authorization Requirements",
                    "description": "Patient authorization required for PHI disclosure",
                    "patterns": [r"without.*authorization", r"no.*consent.*required"],
                    "level": ComplianceLevel.CRITICAL,
                    "validation": "authorization_check",
                    "remediation": ["Obtain patient authorization", "Document consent process"]
                }
            ],
            ComplianceFramework.GDPR: [
                {
                    "rule_name": "Data Minimization",
                    "description": "Process only necessary personal data",
                    "patterns": [r"collect.*all.*data", r"store.*everything", r"unnecessary.*personal.*data"],
                    "level": ComplianceLevel.HIGH,
                    "validation": "data_necessity_check",
                    "remediation": ["Limit data collection to necessary", "Review data processing purposes"]
                },
                {
                    "rule_name": "Consent Requirements",
                    "description": "Clear consent required for personal data processing",
                    "patterns": [r"without.*consent", r"implied.*consent", r"automatic.*opt-in"],
                    "level": ComplianceLevel.CRITICAL,
                    "validation": "consent_validation",
                    "remediation": ["Obtain explicit consent", "Implement opt-in mechanisms"]
                },
                {
                    "rule_name": "Right to be Forgotten",
                    "description": "Users must be able to request data deletion",
                    "patterns": [r"cannot.*delete", r"permanent.*storage", r"no.*deletion.*option"],
                    "level": ComplianceLevel.MEDIUM,
                    "validation": "deletion_capability_check",
                    "remediation": ["Implement data deletion", "Provide deletion request process"]
                }
            ],
            ComplianceFramework.SOX: [
                {
                    "rule_name": "Financial Data Accuracy",
                    "description": "Financial data must be accurate and verifiable",
                    "patterns": [r"unverified.*financial", r"estimated.*(?:revenue|profit)", r"approximate.*financial"],
                    "level": ComplianceLevel.CRITICAL,
                    "validation": "accuracy_verification",
                    "remediation": ["Verify financial data accuracy", "Provide supporting documentation"]
                },
                {
                    "rule_name": "Internal Controls",
                    "description": "Adequate internal controls must be maintained",
                    "patterns": [r"no.*controls", r"bypass.*approval", r"skip.*review.*process"],
                    "level": ComplianceLevel.HIGH,
                    "validation": "controls_assessment",
                    "remediation": ["Implement internal controls", "Document approval processes"]
                }
            ],
            ComplianceFramework.LEGAL_CITATION: [
                {
                    "rule_name": "Proper Citation Format",
                    "description": "Legal citations must follow proper format",
                    "patterns": [r"\d+\s+[A-Z][a-z]+\s+\d+", r"v\.\s+[A-Z]", r"\(\d{4}\)"],
                    "level": ComplianceLevel.MEDIUM,
                    "validation": "citation_format_check",
                    "remediation": ["Use proper citation format", "Verify case citations"]
                },
                {
                    "rule_name": "Jurisdictional Accuracy",
                    "description": "Legal references must be jurisdictionally appropriate",
                    "patterns": [r"federal.*law.*applies.*to.*state", r"state.*law.*overrides.*federal"],
                    "level": ComplianceLevel.HIGH,
                    "validation": "jurisdiction_check",
                    "remediation": ["Verify jurisdictional applicability", "Consult legal expert"]
                }
            ]
        }

        # Domain to framework mapping
        self.domain_frameworks = {
            "medical": [ComplianceFramework.HIPAA, ComplianceFramework.FDA],
            "healthcare": [ComplianceFramework.HIPAA, ComplianceFramework.FDA],
            "financial": [ComplianceFramework.SOX, ComplianceFramework.PCI_DSS],
            "legal": [ComplianceFramework.LEGAL_CITATION, ComplianceFramework.GDPR],
            "privacy": [ComplianceFramework.GDPR, ComplianceFramework.HIPAA],
            "security": [ComplianceFramework.ISO_27001, ComplianceFramework.PCI_DSS],
            "general": [ComplianceFramework.GENERAL, ComplianceFramework.GDPR]
        }

        # Compliance scoring weights
        self.compliance_weights = {
            ComplianceLevel.CRITICAL: 1.0,  # Must pass
            ComplianceLevel.HIGH: 0.8,     # Important
            ComplianceLevel.MEDIUM: 0.6,   # Recommended
            ComplianceLevel.LOW: 0.4       # Nice to have
        }

    async def executeTask(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute compliance validation"""

        # Input validation
        if not input_data or "content" not in input_data:
            return {
                "success": False,
                "error": "Missing content in input_data",
                "compliance_result": None,
                "confidence": 0.0
            }

        content = input_data["content"]
        domain = input_data.get("domain", "general")
        specific_frameworks = input_data.get("frameworks", None)
        compliance_level = input_data.get("compliance_level", "high")

        # Start compliance validation reasoning
        reasoning_steps = []

        try:
            # Step 1: Determine applicable compliance frameworks
            reasoning_steps.append(f"Determining applicable compliance frameworks for {domain} domain...")
            applicable_frameworks = await self._determine_applicable_frameworks(
                domain, specific_frameworks, content
            )

            # Step 2: Load compliance rules for frameworks
            reasoning_steps.append(f"Loading compliance rules for {len(applicable_frameworks)} frameworks...")
            compliance_rules = await self._load_compliance_rules(applicable_frameworks, compliance_level)

            # Step 3: Validate content against each rule
            reasoning_steps.append("Validating content against compliance rules...")
            violations = await self._validate_content_compliance(content, compliance_rules, domain)

            # Step 4: Calculate compliance score
            reasoning_steps.append("Calculating overall compliance score...")
            compliance_score = await self._calculate_compliance_score(
                compliance_rules, violations
            )

            # Step 5: Determine overall compliance status
            reasoning_steps.append("Determining overall compliance status...")
            compliance_status = await self._determine_compliance_status(
                violations, compliance_score
            )

            # Step 6: Generate remediation recommendations
            reasoning_steps.append("Generating compliance remediation recommendations...")
            recommendations = await self._generate_remediation_recommendations(
                violations, domain, applicable_frameworks
            )

            # Step 7: Store compliance learning patterns
            reasoning_steps.append("Storing compliance patterns for cross-project learning...")
            await self._store_compliance_learnings(
                domain, applicable_frameworks, violations, compliance_score
            )

            # Build comprehensive result
            final_result = ComplianceValidationResult(
                content_id=input_data.get("content_id", f"COMP_{datetime.now().strftime('%Y%m%d_%H%M%S')}"),
                domain=domain,
                frameworks_checked=applicable_frameworks,
                rules_evaluated=compliance_rules,
                violations_found=violations,
                compliance_score=compliance_score,
                overall_status=compliance_status,
                recommendations=recommendations,
                success=True
            )

            result = {
                "success": True,
                "compliance_result": final_result.__dict__,
                "compliance_statistics": {
                    "frameworks_checked": len(applicable_frameworks),
                    "rules_evaluated": len(compliance_rules),
                    "violations_found": len(violations),
                    "critical_violations": len([v for v in violations if v.severity == ComplianceLevel.CRITICAL]),
                    "compliance_score": compliance_score
                },
                "confidence": self._calculate_validation_confidence(compliance_rules, violations),
                "domain": domain,
                "reasoning_steps": reasoning_steps,
                "validation_timestamp": datetime.now().isoformat()
            }

            # Meta-reasoning evaluation
            if hasattr(self, '_meta_reasoning_engine') and self._meta_reasoning_engine:
                meta_result = await self._meta_reasoning_engine.evaluate_decision(
                    decision_context="compliance_validation",
                    input_data=input_data,
                    output_data=result,
                    confidence=result["confidence"]
                )
                result["meta_reasoning"] = meta_result

            return result

        except Exception as e:
            return {
                "success": False,
                "error": f"Compliance validation failed: {str(e)}",
                "compliance_result": None,
                "confidence": 0.0,
                "reasoning_steps": reasoning_steps
            }

    async def _determine_applicable_frameworks(
        self,
        domain: str,
        specific_frameworks: Optional[List[str]],
        content: str
    ) -> List[ComplianceFramework]:
        """Determine which compliance frameworks apply"""

        if specific_frameworks:
            # Use specified frameworks
            return [ComplianceFramework(fw.lower()) for fw in specific_frameworks
                   if fw.lower() in [f.value for f in ComplianceFramework]]

        # Auto-detect based on domain
        frameworks = self.domain_frameworks.get(domain, [ComplianceFramework.GENERAL])

        # Content-based detection
        content_lower = content.lower()

        # Check for HIPAA indicators
        if any(term in content_lower for term in ["patient", "medical record", "phi", "hipaa"]):
            if ComplianceFramework.HIPAA not in frameworks:
                frameworks.append(ComplianceFramework.HIPAA)

        # Check for GDPR indicators
        if any(term in content_lower for term in ["personal data", "gdpr", "consent", "privacy"]):
            if ComplianceFramework.GDPR not in frameworks:
                frameworks.append(ComplianceFramework.GDPR)

        # Check for financial indicators
        if any(term in content_lower for term in ["financial", "sox", "revenue", "audit"]):
            if ComplianceFramework.SOX not in frameworks:
                frameworks.append(ComplianceFramework.SOX)

        # Check for legal indicators
        if any(term in content_lower for term in ["citation", "case law", "statute", "regulation"]):
            if ComplianceFramework.LEGAL_CITATION not in frameworks:
                frameworks.append(ComplianceFramework.LEGAL_CITATION)

        return frameworks

    async def _load_compliance_rules(
        self,
        frameworks: List[ComplianceFramework],
        compliance_level: str
    ) -> List[ComplianceRule]:
        """Load compliance rules for specified frameworks"""

        rules = []
        rule_counter = 1

        for framework in frameworks:
            framework_rules = self.compliance_rules.get(framework, [])

            for rule_config in framework_rules:
                # Filter by compliance level if specified
                if compliance_level == "critical" and rule_config["level"] != ComplianceLevel.CRITICAL:
                    continue
                elif compliance_level == "high" and rule_config["level"] == ComplianceLevel.LOW:
                    continue

                rule = ComplianceRule(
                    rule_id=f"{framework.value.upper()}_{rule_counter:03d}",
                    framework=framework,
                    rule_name=rule_config["rule_name"],
                    description=rule_config["description"],
                    requirement_text=rule_config["description"],
                    compliance_level=rule_config["level"],
                    validation_method=rule_config["validation"],
                    patterns=rule_config["patterns"],
                    exceptions=[],
                    remediation_steps=rule_config["remediation"],
                    confidence=0.9
                )
                rules.append(rule)
                rule_counter += 1

        return rules

    async def _validate_content_compliance(
        self,
        content: str,
        rules: List[ComplianceRule],
        domain: str
    ) -> List[ComplianceViolation]:
        """Validate content against compliance rules"""

        violations = []
        violation_counter = 1

        for rule in rules:
            # Check each pattern in the rule
            for pattern in rule.patterns:
                matches = list(re.finditer(pattern, content, re.IGNORECASE))

                for match in matches:
                    # Determine if this is actually a violation
                    is_violation = await self._is_pattern_violation(
                        match, rule, content, domain
                    )

                    if is_violation:
                        violation = ComplianceViolation(
                            violation_id=f"VIOL_{violation_counter:03d}",
                            rule_violated=rule,
                            violation_description=f"Content violates {rule.rule_name}: {match.group(0)}",
                            location=f"Position {match.start()}-{match.end()}",
                            severity=rule.compliance_level,
                            evidence=[match.group(0)],
                            suggested_fix=self._generate_violation_fix(rule, match.group(0)),
                            blocking=rule.compliance_level in [ComplianceLevel.CRITICAL, ComplianceLevel.HIGH],
                            confidence=0.8
                        )
                        violations.append(violation)
                        violation_counter += 1

        return violations

    async def _is_pattern_violation(
        self,
        match: re.Match,
        rule: ComplianceRule,
        content: str,
        domain: str
    ) -> bool:
        """Determine if a pattern match constitutes a violation"""

        matched_text = match.group(0).lower()

        # Check for exceptions in the rule
        for exception in rule.exceptions:
            if exception.lower() in matched_text:
                return False

        # Framework-specific violation logic
        if rule.framework == ComplianceFramework.HIPAA:
            # Check if PHI is in appropriate context
            context_window = content[max(0, match.start()-50):match.end()+50].lower()
            if any(safe_term in context_window for safe_term in ["anonymized", "de-identified", "example"]):
                return False

        elif rule.framework == ComplianceFramework.GDPR:
            # Check if data processing has proper context
            context_window = content[max(0, match.start()-50):match.end()+50].lower()
            if any(safe_term in context_window for safe_term in ["with consent", "legitimate interest", "example"]):
                return False

        elif rule.framework == ComplianceFramework.LEGAL_CITATION:
            # More lenient for legal citations - check if it's a reasonable citation format
            if re.match(r'.*v\..*\d{4}.*', matched_text):
                return False  # Properly formatted citation

        return True

    def _generate_violation_fix(self, rule: ComplianceRule, violated_text: str) -> str:
        """Generate a suggested fix for the violation"""

        if rule.framework == ComplianceFramework.HIPAA:
            if "patient" in violated_text.lower():
                return "Replace with 'the individual' or use patient identifier"
            elif "name" in violated_text.lower():
                return "Remove specific names or use initials"

        elif rule.framework == ComplianceFramework.GDPR:
            if "data" in violated_text.lower():
                return "Ensure proper consent and legal basis for data processing"

        elif rule.framework == ComplianceFramework.SOX:
            if "financial" in violated_text.lower():
                return "Verify accuracy and provide supporting documentation"

        # Default remediation from rule
        return rule.remediation_steps[0] if rule.remediation_steps else "Review compliance requirements"

    async def _calculate_compliance_score(
        self,
        rules: List[ComplianceRule],
        violations: List[ComplianceViolation]
    ) -> float:
        """Calculate overall compliance score"""

        if not rules:
            return 1.0

        # Calculate weighted score
        total_weight = sum(self.compliance_weights[rule.compliance_level] for rule in rules)
        violation_weight = sum(
            self.compliance_weights[violation.severity] for violation in violations
        )

        if total_weight == 0:
            return 1.0

        compliance_score = max(0.0, 1.0 - (violation_weight / total_weight))

        return compliance_score

    async def _determine_compliance_status(
        self,
        violations: List[ComplianceViolation],
        compliance_score: float
    ) -> str:
        """Determine overall compliance status"""

        critical_violations = [v for v in violations if v.severity == ComplianceLevel.CRITICAL]
        high_violations = [v for v in violations if v.severity == ComplianceLevel.HIGH]

        if critical_violations:
            return "non_compliant"
        elif high_violations and compliance_score < 0.8:
            return "needs_review"
        elif compliance_score >= 0.9:
            return "compliant"
        else:
            return "needs_review"

    async def _generate_remediation_recommendations(
        self,
        violations: List[ComplianceViolation],
        domain: str,
        frameworks: List[ComplianceFramework]
    ) -> List[str]:
        """Generate remediation recommendations"""

        recommendations = []

        # Address critical violations first
        critical_violations = [v for v in violations if v.severity == ComplianceLevel.CRITICAL]
        if critical_violations:
            recommendations.append("Address critical compliance violations before proceeding")
            for violation in critical_violations[:3]:  # Top 3
                recommendations.append(f"Critical: {violation.suggested_fix}")

        # Framework-specific recommendations
        for framework in frameworks:
            if framework == ComplianceFramework.HIPAA:
                recommendations.append("Review all PHI handling procedures")
                recommendations.append("Ensure minimum necessary standard compliance")

            elif framework == ComplianceFramework.GDPR:
                recommendations.append("Verify consent mechanisms for personal data")
                recommendations.append("Document legal basis for data processing")

            elif framework == ComplianceFramework.SOX:
                recommendations.append("Verify financial data accuracy with supporting documentation")
                recommendations.append("Review internal control procedures")

        # General recommendations
        if len(violations) > 5:
            recommendations.append("Consider comprehensive compliance review")

        return recommendations

    def _calculate_validation_confidence(
        self,
        rules: List[ComplianceRule],
        violations: List[ComplianceViolation]
    ) -> float:
        """Calculate confidence in the validation result"""

        base_confidence = 0.8

        # Boost for having rules to validate against
        if rules:
            base_confidence += min(len(rules) * 0.02, 0.1)

        # Reduce for ambiguous violations
        ambiguous_violations = len([v for v in violations if v.confidence < 0.7])
        base_confidence -= ambiguous_violations * 0.05

        # Boost for clear violations
        clear_violations = len([v for v in violations if v.confidence > 0.9])
        base_confidence += clear_violations * 0.02

        return max(0.0, min(1.0, base_confidence))

    async def _store_compliance_learnings(
        self,
        domain: str,
        frameworks: List[ComplianceFramework],
        violations: List[ComplianceViolation],
        compliance_score: float
    ):
        """Store compliance validation patterns for cross-project learning"""

        if not self._memory_manager:
            return

        learning_data = {
            "agent_type": "compliance_validation_agent",
            "domain": domain,
            "timestamp": datetime.now().isoformat(),
            "frameworks_checked": [fw.value for fw in frameworks],
            "violations_found": len(violations),
            "compliance_score": compliance_score,
            "critical_violations": len([v for v in violations if v.severity == ComplianceLevel.CRITICAL]),
            "violation_types": [v.rule_violated.rule_name for v in violations],
            "validation_success": compliance_score > 0.8
        }

        await self._memory_manager.store(
            key=f"compliance_validation_{domain}_{datetime.now().strftime('%Y%m%d_%H%M')}",
            value=learning_data
        )

    async def explainReasoning(self) -> Dict[str, Any]:
        """Explain the compliance validation agent's reasoning process"""

        return {
            "agent_perspective": "Compliance Validation Agent",
            "focus_areas": [
                "Regulatory compliance verification",
                "Industry standards validation",
                "Privacy and security compliance",
                "Legal requirement checking",
                "Multi-framework validation"
            ],
            "supported_frameworks": [fw.value for fw in ComplianceFramework],
            "supported_domains": list(self.domain_frameworks.keys()),
            "compliance_levels": [cl.value for cl in ComplianceLevel],
            "validation_methods": ["pattern_matching", "context_analysis", "expert_review"],
            "confidence_factors": [
                "Rule pattern match accuracy",
                "Framework applicability assessment",
                "Violation severity evaluation",
                "Remediation feasibility"
            ],
            "learning_capabilities": [
                "Framework pattern optimization",
                "Domain-specific rule learning",
                "Violation pattern recognition",
                "False positive reduction"
            ],
            "total_compliance_rules": sum(len(rules) for rules in self.compliance_rules.values())
        }

    def getCapabilities(self) -> List[str]:
        """Return compliance validation capabilities"""
        return self.capabilities

    def getInputTypes(self) -> List[str]:
        """Return supported input types"""
        return self.input_types

    def getOutputTypes(self) -> List[str]:
        """Return generated output types"""
        return self.output_types
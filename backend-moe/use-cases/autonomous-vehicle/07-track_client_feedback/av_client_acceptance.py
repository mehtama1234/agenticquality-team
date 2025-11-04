"""
AV Client Acceptance Tracking with Regulatory Compliance
=======================================================
Tracks client acceptance rates, identifies rejection patterns,
and maintains regulatory audit trails for autonomous vehicle data.
"""
from typing import Dict, List, Any, Optional, Tuple
import logging
from datetime import datetime, timezone
from dataclasses import dataclass
from enum import Enum
import json

logger = logging.getLogger(__name__)

class RejectionType(Enum):
    """Types of annotation rejections from clients"""
    MISSED_PEDESTRIAN = "missed_pedestrian"
    MISSED_CYCLIST = "missed_cyclist"
    MISSED_VEHICLE = "missed_vehicle"
    BOX_3D_ERROR = "3d_box_error"
    DISTANCE_ERROR = "distance_error"
    TRAFFIC_LIGHT_ERROR = "traffic_light_error"
    LANE_ERROR = "lane_error"
    FALSE_POSITIVE = "false_positive"
    MISSED_RARE_EVENT = "missed_rare_event"
    OCCLUSION_ERROR = "occlusion_error"
    TRACKING_ERROR = "tracking_error"

class CorrectiveAction(Enum):
    """Corrective actions for quality issues"""
    IMMEDIATE_SUSPENSION = "immediate_suspension"
    MANDATORY_RETRAINING = "mandatory_retraining"
    ADDITIONAL_TRAINING = "additional_training"
    WEIGHT_REDUCTION = "weight_reduction"
    INCREASED_QA = "increased_qa"
    EXPERT_REVIEW = "expert_review"
    AI_RETRAINING = "ai_retraining"
    PROCESS_UPDATE = "process_update"

@dataclass
class ClientFeedback:
    """Client feedback on delivered annotations"""
    batch_id: str
    client_id: str
    total_sequences: int
    accepted_sequences: int
    rejected_sequences: List[Dict[str, Any]]
    feedback_timestamp: str

    # Detailed metrics
    pedestrian_accuracy: float
    vehicle_accuracy: float
    cyclist_accuracy: float
    mean_3d_error_cm: float
    lane_accuracy: float
    traffic_signal_accuracy: float
    rare_events_detected: int
    rare_events_total: int

    # Client model performance
    model_performance_impact: Optional[Dict[str, float]]
    specific_issues: List[str]
    priority_improvements: List[str]

@dataclass
class AuditRecord:
    """Regulatory audit trail for rejected annotations"""
    record_id: str
    sequence_id: str
    batch_id: str
    rejection_type: RejectionType
    rejection_reason: str

    # Annotation details
    annotator_id: Optional[str]
    ai_agent_id: Optional[str]
    routing_decision: Dict[str, Any]
    difficulty_assessment: float
    safety_critical: bool

    # Timestamps
    annotation_timestamp: str
    rejection_timestamp: str

    # Resolution
    corrective_action: CorrectiveAction
    reprocessed: bool
    reprocess_result: Optional[str]

    # Regulatory fields
    regulatory_reportable: bool
    safety_incident: bool
    client_notified: bool

class AVClientAcceptanceTracker:
    """
    Tracks client acceptance of AV training data annotations.
    Maintains regulatory compliance and drives quality improvements.
    """

    def __init__(self, database_connection, regulatory_api):
        self.db = database_connection
        self.regulatory_api = regulatory_api
        self.acceptance_thresholds = self._initialize_thresholds()
        self.audit_trail = []

    def _initialize_thresholds(self) -> Dict[str, float]:
        """Initialize acceptance thresholds for different metrics"""
        return {
            "overall_acceptance": 0.98,
            "pedestrian_accuracy": 0.995,
            "vehicle_accuracy": 0.99,
            "cyclist_accuracy": 0.99,
            "3d_error_tolerance_cm": 10,
            "lane_accuracy": 0.95,
            "traffic_signal_accuracy": 1.00,
            "rare_event_detection": 0.90
        }

    def track_client_feedback(self, feedback: ClientFeedback) -> Dict[str, Any]:
        """
        Process client feedback and trigger appropriate actions.
        Returns summary of actions taken.
        """
        logger.info(f"Processing client feedback for batch {feedback.batch_id}")

        # Calculate acceptance rate
        acceptance_rate = feedback.accepted_sequences / feedback.total_sequences

        actions_taken = {
            "audit_records_created": 0,
            "annotators_suspended": [],
            "retraining_assigned": [],
            "ai_retraining_triggered": False,
            "process_updates": [],
            "regulatory_reports": []
        }

        # Process rejected sequences
        for rejected in feedback.rejected_sequences:
            audit_record = self._create_audit_record(rejected, feedback)
            self.audit_trail.append(audit_record)
            actions_taken["audit_records_created"] += 1

            # Determine and execute corrective action
            action_result = self._execute_corrective_action(audit_record)
            self._update_action_summary(actions_taken, action_result)

            # Check regulatory reporting requirements
            if audit_record.regulatory_reportable:
                self._file_regulatory_report(audit_record)
                actions_taken["regulatory_reports"].append(audit_record.record_id)

        # Update system thresholds based on feedback
        threshold_updates = self._update_system_thresholds(feedback, acceptance_rate)
        actions_taken["threshold_updates"] = threshold_updates

        # Analyze patterns in rejections
        patterns = self._analyze_rejection_patterns(feedback.rejected_sequences)
        actions_taken["identified_patterns"] = patterns

        # Store feedback and actions
        self._store_feedback_and_actions(feedback, actions_taken)

        # Generate summary report
        summary = self._generate_feedback_summary(feedback, actions_taken)

        return summary

    def _create_audit_record(self, rejected_sequence: Dict, feedback: ClientFeedback) -> AuditRecord:
        """Create detailed audit record for rejected annotation"""
        # Fetch original annotation details
        annotation = self._fetch_annotation_details(rejected_sequence["sequence_id"])

        # Determine rejection type
        rejection_type = self._classify_rejection(rejected_sequence["rejection_reason"])

        # Check if safety critical
        safety_critical = rejection_type in [
            RejectionType.MISSED_PEDESTRIAN,
            RejectionType.MISSED_CYCLIST,
            RejectionType.TRAFFIC_LIGHT_ERROR
        ]

        # Determine corrective action
        corrective_action = self._determine_corrective_action(
            rejection_type,
            annotation,
            safety_critical
        )

        # Create audit record
        audit_record = AuditRecord(
            record_id=self._generate_record_id(),
            sequence_id=rejected_sequence["sequence_id"],
            batch_id=feedback.batch_id,
            rejection_type=rejection_type,
            rejection_reason=rejected_sequence["rejection_reason"],
            annotator_id=annotation.get("annotator_id"),
            ai_agent_id=annotation.get("ai_agent_id"),
            routing_decision=annotation.get("routing_decision", {}),
            difficulty_assessment=annotation.get("difficulty_score", 0),
            safety_critical=safety_critical,
            annotation_timestamp=annotation.get("timestamp", ""),
            rejection_timestamp=feedback.feedback_timestamp,
            corrective_action=corrective_action,
            reprocessed=False,
            reprocess_result=None,
            regulatory_reportable=safety_critical and rejection_type == RejectionType.MISSED_PEDESTRIAN,
            safety_incident=rejection_type == RejectionType.MISSED_PEDESTRIAN,
            client_notified=False
        )

        return audit_record

    def _classify_rejection(self, rejection_reason: str) -> RejectionType:
        """Classify rejection reason into type"""
        reason_lower = rejection_reason.lower()

        if "pedestrian" in reason_lower and "miss" in reason_lower:
            return RejectionType.MISSED_PEDESTRIAN
        elif "cyclist" in reason_lower and "miss" in reason_lower:
            return RejectionType.MISSED_CYCLIST
        elif "vehicle" in reason_lower and "miss" in reason_lower:
            return RejectionType.MISSED_VEHICLE
        elif "3d" in reason_lower or "box" in reason_lower:
            return RejectionType.BOX_3D_ERROR
        elif "distance" in reason_lower:
            return RejectionType.DISTANCE_ERROR
        elif "traffic" in reason_lower and "light" in reason_lower:
            return RejectionType.TRAFFIC_LIGHT_ERROR
        elif "lane" in reason_lower:
            return RejectionType.LANE_ERROR
        elif "false" in reason_lower and "positive" in reason_lower:
            return RejectionType.FALSE_POSITIVE
        elif "rare" in reason_lower or "event" in reason_lower:
            return RejectionType.MISSED_RARE_EVENT
        elif "occlusion" in reason_lower:
            return RejectionType.OCCLUSION_ERROR
        elif "track" in reason_lower:
            return RejectionType.TRACKING_ERROR
        else:
            return RejectionType.BOX_3D_ERROR  # Default

    def _determine_corrective_action(self, rejection_type: RejectionType,
                                    annotation: Dict, safety_critical: bool) -> CorrectiveAction:
        """Determine appropriate corrective action based on rejection"""

        # Critical safety failures require immediate action
        if rejection_type == RejectionType.MISSED_PEDESTRIAN:
            return CorrectiveAction.IMMEDIATE_SUSPENSION

        elif rejection_type == RejectionType.MISSED_CYCLIST:
            return CorrectiveAction.MANDATORY_RETRAINING

        elif rejection_type == RejectionType.TRAFFIC_LIGHT_ERROR:
            return CorrectiveAction.MANDATORY_RETRAINING

        # Precision errors need training
        elif rejection_type == RejectionType.BOX_3D_ERROR:
            if annotation.get("ai_involved", False):
                return CorrectiveAction.AI_RETRAINING
            else:
                return CorrectiveAction.ADDITIONAL_TRAINING

        elif rejection_type == RejectionType.DISTANCE_ERROR:
            return CorrectiveAction.ADDITIONAL_TRAINING

        # Process issues
        elif rejection_type == RejectionType.MISSED_RARE_EVENT:
            return CorrectiveAction.PROCESS_UPDATE

        # Quality issues
        elif rejection_type == RejectionType.FALSE_POSITIVE:
            return CorrectiveAction.WEIGHT_REDUCTION

        else:
            if safety_critical:
                return CorrectiveAction.EXPERT_REVIEW
            else:
                return CorrectiveAction.INCREASED_QA

    def _execute_corrective_action(self, audit_record: AuditRecord) -> Dict[str, Any]:
        """Execute the determined corrective action"""
        action_result = {
            "action": audit_record.corrective_action,
            "executed": False,
            "details": {}
        }

        if audit_record.corrective_action == CorrectiveAction.IMMEDIATE_SUSPENSION:
            # Suspend annotator immediately
            if audit_record.annotator_id:
                self._suspend_annotator(audit_record.annotator_id)
                self._escalate_to_safety_team(audit_record)
                action_result["executed"] = True
                action_result["details"]["annotator_suspended"] = audit_record.annotator_id
                action_result["details"]["safety_escalation"] = True

                logger.critical(f"SAFETY VIOLATION: Suspended annotator {audit_record.annotator_id} "
                              f"for missing pedestrian in sequence {audit_record.sequence_id}")

        elif audit_record.corrective_action == CorrectiveAction.MANDATORY_RETRAINING:
            # Assign mandatory retraining
            if audit_record.annotator_id:
                training_id = self._assign_mandatory_training(
                    audit_record.annotator_id,
                    audit_record.rejection_type
                )
                self._restrict_annotator_scope(audit_record.annotator_id)
                action_result["executed"] = True
                action_result["details"]["training_assigned"] = training_id
                action_result["details"]["scope_restricted"] = True

        elif audit_record.corrective_action == CorrectiveAction.ADDITIONAL_TRAINING:
            # Assign additional training
            if audit_record.annotator_id:
                training_id = self._assign_training(
                    audit_record.annotator_id,
                    audit_record.rejection_type
                )
                action_result["executed"] = True
                action_result["details"]["training_assigned"] = training_id

        elif audit_record.corrective_action == CorrectiveAction.WEIGHT_REDUCTION:
            # Reduce annotator weight
            if audit_record.annotator_id:
                old_weight = self._get_annotator_weight(audit_record.annotator_id)
                reduction = 0.10 if audit_record.safety_critical else 0.05
                new_weight = self._reduce_annotator_weight(audit_record.annotator_id, reduction)
                action_result["executed"] = True
                action_result["details"]["weight_reduced"] = {
                    "old": old_weight,
                    "new": new_weight,
                    "reduction": reduction
                }

        elif audit_record.corrective_action == CorrectiveAction.INCREASED_QA:
            # Increase QA sampling for annotator
            if audit_record.annotator_id:
                new_rate = self._increase_qa_sampling(audit_record.annotator_id, multiplier=2.0)
                action_result["executed"] = True
                action_result["details"]["qa_rate"] = new_rate

        elif audit_record.corrective_action == CorrectiveAction.AI_RETRAINING:
            # Add to AI retraining queue
            if audit_record.ai_agent_id:
                self._add_to_ai_retraining(
                    audit_record.ai_agent_id,
                    audit_record.sequence_id,
                    audit_record.rejection_type
                )
                action_result["executed"] = True
                action_result["details"]["ai_retraining_queued"] = True

        elif audit_record.corrective_action == CorrectiveAction.EXPERT_REVIEW:
            # Schedule expert review
            review_id = self._schedule_expert_review(audit_record)
            action_result["executed"] = True
            action_result["details"]["expert_review_id"] = review_id

        elif audit_record.corrective_action == CorrectiveAction.PROCESS_UPDATE:
            # Update annotation process
            process_update = self._update_annotation_process(audit_record.rejection_type)
            action_result["executed"] = True
            action_result["details"]["process_update"] = process_update

        return action_result

    def _update_system_thresholds(self, feedback: ClientFeedback, acceptance_rate: float) -> Dict[str, Any]:
        """Update system thresholds based on client feedback"""
        updates = {}

        # Check overall acceptance rate
        if acceptance_rate < self.acceptance_thresholds["overall_acceptance"]:
            # Tighten auto-approval thresholds
            updates["auto_approval_threshold"] = self._tighten_auto_approval(
                tightening_factor=0.05
            )

            # Increase human QA sampling
            updates["qa_sampling_increase"] = self._increase_global_qa_rate(
                increase_factor=0.10
            )

        # Check safety-critical accuracy
        if feedback.pedestrian_accuracy < self.acceptance_thresholds["pedestrian_accuracy"]:
            # Critical issue - increase dual annotation
            updates["dual_annotation_increase"] = self._increase_dual_annotation(
                object_class="pedestrian",
                increase_factor=0.20
            )

            # Trigger safety review
            updates["safety_review"] = self._trigger_safety_review()

        # Check 3D box accuracy
        if feedback.mean_3d_error_cm > self.acceptance_thresholds["3d_error_tolerance_cm"]:
            # Increase human refinement rate
            updates["human_refinement_increase"] = self._increase_human_refinement(
                increase_factor=0.15
            )

        # Check rare event detection
        rare_event_rate = feedback.rare_events_detected / feedback.rare_events_total if feedback.rare_events_total > 0 else 1.0
        if rare_event_rate < self.acceptance_thresholds["rare_event_detection"]:
            # Improve rare event detection
            updates["rare_event_training"] = self._enhance_rare_event_detection()

        return updates

    def _analyze_rejection_patterns(self, rejected_sequences: List[Dict]) -> Dict[str, Any]:
        """Analyze patterns in rejected annotations"""
        patterns = {
            "by_type": {},
            "by_annotator": {},
            "by_difficulty": {},
            "by_time": {},
            "systematic_issues": []
        }

        for rejected in rejected_sequences:
            # Count by rejection type
            rejection_type = self._classify_rejection(rejected["rejection_reason"])
            patterns["by_type"][rejection_type.value] = patterns["by_type"].get(rejection_type.value, 0) + 1

            # Count by annotator
            annotation = self._fetch_annotation_details(rejected["sequence_id"])
            if annotation.get("annotator_id"):
                ann_id = annotation["annotator_id"]
                patterns["by_annotator"][ann_id] = patterns["by_annotator"].get(ann_id, 0) + 1

            # Count by difficulty
            difficulty = annotation.get("difficulty_score", 0)
            difficulty_bucket = f"difficulty_{int(difficulty // 2) * 2}-{int(difficulty // 2) * 2 + 2}"
            patterns["by_difficulty"][difficulty_bucket] = patterns["by_difficulty"].get(difficulty_bucket, 0) + 1

        # Identify systematic issues
        for annotator_id, count in patterns["by_annotator"].items():
            if count >= 3:  # Multiple rejections from same annotator
                patterns["systematic_issues"].append({
                    "type": "annotator_quality",
                    "annotator_id": annotator_id,
                    "rejection_count": count
                })

        # Check for specific scenario issues
        if patterns["by_type"].get(RejectionType.MISSED_RARE_EVENT.value, 0) > 2:
            patterns["systematic_issues"].append({
                "type": "rare_event_detection",
                "count": patterns["by_type"][RejectionType.MISSED_RARE_EVENT.value]
            })

        return patterns

    def _file_regulatory_report(self, audit_record: AuditRecord):
        """File regulatory report for safety-critical failures"""
        report = {
            "incident_type": "annotation_quality_failure",
            "severity": "critical" if audit_record.safety_incident else "high",
            "audit_record_id": audit_record.record_id,
            "sequence_id": audit_record.sequence_id,
            "rejection_type": audit_record.rejection_type.value,
            "annotator_id": audit_record.annotator_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "corrective_action": audit_record.corrective_action.value,
            "client_impact": "training_data_quality",
            "safety_impact": audit_record.safety_incident
        }

        # Submit to regulatory API
        self.regulatory_api.submit_report(report)

        # Log for audit
        logger.info(f"Filed regulatory report for {audit_record.record_id}")

    def analyze_model_performance_impact(self, model_metrics: Dict[str, float],
                                        annotation_batches: List[str]) -> Dict[str, Any]:
        """
        Analyze how annotation quality impacts client model performance.
        Critical for identifying systematic annotation issues.
        """
        analysis = {
            "performance_gaps": [],
            "annotation_corrections": [],
            "retraining_recommendations": []
        }

        # Check pedestrian detection performance
        if model_metrics.get("pedestrian_recall", 1.0) < 0.995:
            logger.critical(f"Model pedestrian recall below safety threshold: {model_metrics['pedestrian_recall']}")

            # Trace back to training annotations
            for batch_id in annotation_batches:
                batch_annotations = self._fetch_batch_annotations(batch_id)

                # Check for annotation errors in failed cases
                for failed_case in model_metrics.get("failure_cases", []):
                    if failed_case["class"] == "pedestrian":
                        matching_annotation = self._find_matching_annotation(
                            failed_case["scene_id"],
                            batch_annotations
                        )

                        if matching_annotation:
                            # Expert review of annotation
                            expert_review = self._request_expert_review(matching_annotation)

                            if not expert_review["correct"]:
                                analysis["annotation_corrections"].append({
                                    "sequence_id": matching_annotation["sequence_id"],
                                    "error_type": "missed_pedestrian",
                                    "annotator_id": matching_annotation["annotator_id"],
                                    "corrected_annotation": expert_review["correction"]
                                })

                                # Take immediate action
                                self._suspend_annotator(matching_annotation["annotator_id"])
                                self._update_training_data(
                                    matching_annotation["sequence_id"],
                                    expert_review["correction"]
                                )

        # Identify weak scenarios
        weak_scenarios = self._identify_weak_scenarios(model_metrics.get("failure_cases", []))

        for scenario in weak_scenarios:
            analysis["retraining_recommendations"].append({
                "scenario_type": scenario["type"],
                "current_accuracy": scenario["accuracy"],
                "recommended_action": "increase_sampling",
                "sampling_increase": 0.20
            })

            # Update routing rules for weak scenarios
            self._update_scenario_routing(scenario["type"], min_level="senior")

        return analysis

    def generate_compliance_report(self, time_period: str) -> str:
        """Generate regulatory compliance report"""
        report = f"""
AV Annotation Regulatory Compliance Report
==========================================
Period: {time_period}

Safety-Critical Incidents:
-------------------------
"""

        # Count safety incidents
        safety_incidents = [r for r in self.audit_trail if r.safety_incident]
        report += f"Total Safety Incidents: {len(safety_incidents)}\n"

        for incident in safety_incidents[:10]:  # Show top 10
            report += f"\n  Incident ID: {incident.record_id}\n"
            report += f"  Type: {incident.rejection_type.value}\n"
            report += f"  Annotator: {incident.annotator_id}\n"
            report += f"  Action: {incident.corrective_action.value}\n"

        # Acceptance rates
        report += f"\n\nAcceptance Metrics:\n"
        report += f"-------------------\n"

        # Calculate aggregates
        total_sequences = sum(f.total_sequences for f in self._get_recent_feedback(time_period))
        accepted_sequences = sum(f.accepted_sequences for f in self._get_recent_feedback(time_period))

        if total_sequences > 0:
            report += f"Overall Acceptance Rate: {accepted_sequences/total_sequences:.2%}\n"

        # Corrective actions taken
        report += f"\n\nCorrective Actions:\n"
        report += f"------------------\n"

        action_counts = {}
        for record in self.audit_trail:
            action = record.corrective_action.value
            action_counts[action] = action_counts.get(action, 0) + 1

        for action, count in sorted(action_counts.items(), key=lambda x: x[1], reverse=True):
            report += f"  {action}: {count}\n"

        return report

    # Helper methods (placeholders for actual implementations)
    def _fetch_annotation_details(self, sequence_id: str) -> Dict[str, Any]:
        """Fetch original annotation details from database"""
        return self.db.fetch_annotation(sequence_id)

    def _generate_record_id(self) -> str:
        """Generate unique audit record ID"""
        return f"audit_{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S%f')}"

    def _suspend_annotator(self, annotator_id: str):
        """Suspend annotator from safety-critical work"""
        self.db.update_annotator_status(annotator_id, "suspended")

    def _escalate_to_safety_team(self, audit_record: AuditRecord):
        """Escalate to safety team"""
        # Implementation for safety team escalation
        pass

    def _assign_mandatory_training(self, annotator_id: str, rejection_type: RejectionType) -> str:
        """Assign mandatory training to annotator"""
        return self.db.create_training_assignment(annotator_id, "mandatory", rejection_type.value)

    def _restrict_annotator_scope(self, annotator_id: str):
        """Restrict annotator to non-safety-critical work"""
        self.db.update_annotator_scope(annotator_id, "non_safety_critical_only")

    def _assign_training(self, annotator_id: str, rejection_type: RejectionType) -> str:
        """Assign additional training"""
        return self.db.create_training_assignment(annotator_id, "additional", rejection_type.value)

    def _get_annotator_weight(self, annotator_id: str) -> float:
        """Get current annotator weight"""
        return self.db.get_annotator_weight(annotator_id)

    def _reduce_annotator_weight(self, annotator_id: str, reduction: float) -> float:
        """Reduce annotator weight"""
        current = self._get_annotator_weight(annotator_id)
        new_weight = max(0, current - reduction)
        self.db.update_annotator_weight(annotator_id, new_weight)
        return new_weight

    def _increase_qa_sampling(self, annotator_id: str, multiplier: float) -> float:
        """Increase QA sampling rate for annotator"""
        current_rate = self.db.get_qa_rate(annotator_id)
        new_rate = min(1.0, current_rate * multiplier)
        self.db.update_qa_rate(annotator_id, new_rate)
        return new_rate

    def _add_to_ai_retraining(self, ai_agent_id: str, sequence_id: str, rejection_type: RejectionType):
        """Add case to AI retraining queue"""
        self.db.add_to_retraining_queue(ai_agent_id, sequence_id, rejection_type.value)

    def _schedule_expert_review(self, audit_record: AuditRecord) -> str:
        """Schedule expert review"""
        return self.db.create_expert_review_task(audit_record.sequence_id)

    def _update_annotation_process(self, rejection_type: RejectionType) -> Dict[str, Any]:
        """Update annotation process based on rejection type"""
        # Implementation for process updates
        return {"updated": True, "type": rejection_type.value}

    def _store_feedback_and_actions(self, feedback: ClientFeedback, actions: Dict[str, Any]):
        """Store feedback and actions taken"""
        self.db.store_client_feedback(feedback)
        self.db.store_actions_taken(feedback.batch_id, actions)

    def _generate_feedback_summary(self, feedback: ClientFeedback, actions: Dict[str, Any]) -> Dict[str, Any]:
        """Generate summary of feedback processing"""
        return {
            "batch_id": feedback.batch_id,
            "acceptance_rate": feedback.accepted_sequences / feedback.total_sequences,
            "critical_issues": len([r for r in self.audit_trail if r.safety_incident]),
            "actions_taken": actions,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    def _update_action_summary(self, actions_taken: Dict, action_result: Dict):
        """Update action summary with results"""
        if action_result["executed"]:
            details = action_result["details"]
            if "annotator_suspended" in details:
                actions_taken["annotators_suspended"].append(details["annotator_suspended"])
            if "training_assigned" in details:
                actions_taken["retraining_assigned"].append(details["training_assigned"])
            if "ai_retraining_queued" in details:
                actions_taken["ai_retraining_triggered"] = True
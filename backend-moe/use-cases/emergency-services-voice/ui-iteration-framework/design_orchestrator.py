"""
Iterative Design Orchestration Framework
========================================

Automated system for iteratively improving UI design using LLM judge personas,
Playwright screenshots, and feedback-driven improvements.
"""

import os
import json
import asyncio
from datetime import datetime
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from pathlib import Path
import subprocess
from playwright_automation import capture_screenshots_for_iteration
import base64

@dataclass
class JudgePersona:
    """Defines an LLM judge persona for UI evaluation"""
    name: str
    expertise: str
    background: str
    evaluation_criteria: List[str]
    scoring_weights: Dict[str, float]
    prompt_template: str

@dataclass
class UIFeedback:
    """Feedback from a judge persona"""
    judge_name: str
    iteration: int
    timestamp: datetime
    overall_score: float  # 1-10
    specific_scores: Dict[str, float]
    strengths: List[str]
    weaknesses: List[str]
    improvement_suggestions: List[str]
    priority_issues: List[str]

@dataclass
class DesignIteration:
    """Complete design iteration data"""
    iteration_number: int
    timestamp: datetime
    screenshot_path: str
    code_changes: List[str]
    judge_feedback: List[UIFeedback]
    aggregate_score: float
    improvement_plan: List[str]
    satisfaction_threshold_met: bool

class DesignOrchestrator:
    """
    Orchestrates the iterative design improvement process
    """

    def __init__(self, project_root: str):
        self.project_root = Path(project_root)
        self.iterations_dir = self.project_root / "iterations"
        self.screenshots_dir = self.project_root / "screenshots"
        self.feedback_dir = self.project_root / "feedback"

        # Create directories
        for dir_path in [self.iterations_dir, self.screenshots_dir, self.feedback_dir]:
            dir_path.mkdir(parents=True, exist_ok=True)

        self.judges = self._create_judge_personas()
        self.iterations: List[DesignIteration] = []
        self.satisfaction_threshold = 8.5  # Out of 10
        self.max_iterations = 5

    def _create_judge_personas(self) -> List[JudgePersona]:
        """Create expert judge personas for UI evaluation"""

        personas = [
            JudgePersona(
                name="Dr. Sarah Chen - Emergency Medicine Physician",
                expertise="Emergency Medicine & Clinical Workflows",
                background="20 years as ER doctor, lead physician at Level 1 Trauma Center, expert in emergency protocols and high-stress decision making",
                evaluation_criteria=[
                    "Clinical workflow efficiency",
                    "Medical accuracy requirements",
                    "Stress-reduction design",
                    "Life-critical decision support",
                    "Fatigue-resistant interface"
                ],
                scoring_weights={
                    "clinical_accuracy": 0.3,
                    "workflow_efficiency": 0.25,
                    "stress_management": 0.2,
                    "usability": 0.15,
                    "visual_design": 0.1
                },
                prompt_template="""
                As Dr. Sarah Chen, an emergency medicine physician with 20 years of experience,
                evaluate this emergency annotation interface from a clinical perspective.

                Focus on:
                - Does this support rapid, accurate decision-making under pressure?
                - Will this reduce or increase cognitive load for emergency responders?
                - Are the medical triage workflows clinically sound?
                - Does the interface minimize potential for life-threatening errors?
                - How does this handle the emotional toll of emergency work?

                Rate each aspect 1-10 and provide specific clinical insights.
                """
            ),

            JudgePersona(
                name="Marcus Johnson - 911 Dispatch Supervisor",
                expertise="Emergency Dispatch Operations & Training",
                background="15 years as 911 dispatcher, 5 years as supervisor, trains new dispatchers, handles 2000+ emergency calls monthly",
                evaluation_criteria=[
                    "Dispatcher workflow optimization",
                    "Call handling speed",
                    "Information extraction accuracy",
                    "Multi-tasking support",
                    "Training effectiveness"
                ],
                scoring_weights={
                    "dispatch_efficiency": 0.3,
                    "information_clarity": 0.25,
                    "speed_accuracy_balance": 0.2,
                    "training_support": 0.15,
                    "stress_management": 0.1
                },
                prompt_template="""
                As Marcus Johnson, a 911 dispatch supervisor with 15 years of experience,
                evaluate this interface from an operational dispatch perspective.

                Consider:
                - Can dispatchers use this efficiently during high-volume periods?
                - Does this support the multi-tasking required in dispatch centers?
                - Will this help or hinder new dispatcher training?
                - Does this integrate well with existing CAD systems?
                - How does this handle the emotional resilience dispatchers need?

                Provide scores and operational insights from the dispatch floor.
                """
            ),

            JudgePersona(
                name="Alex Rivera - Senior UX Designer",
                expertise="Human-Computer Interaction & Interface Design",
                background="12 years designing mission-critical software, specialist in high-stress environments, certified in accessibility standards",
                evaluation_criteria=[
                    "User experience design principles",
                    "Accessibility compliance",
                    "Visual hierarchy",
                    "Interaction design",
                    "Information architecture"
                ],
                scoring_weights={
                    "usability": 0.25,
                    "accessibility": 0.2,
                    "visual_design": 0.2,
                    "interaction_design": 0.2,
                    "information_architecture": 0.15
                },
                prompt_template="""
                As Alex Rivera, a senior UX designer specializing in mission-critical software,
                evaluate this interface using established UX principles and best practices.

                Assess:
                - Does the visual hierarchy guide users effectively?
                - Are interaction patterns intuitive and consistent?
                - Does this meet accessibility standards (WCAG 2.1 AA)?
                - How well does the information architecture support user goals?
                - Are there any usability anti-patterns or design debt?

                Provide detailed UX analysis with specific recommendations.
                """
            ),

            JudgePersona(
                name="Dr. James Washington - Cognitive Psychology Expert",
                expertise="Human Cognition & Decision Making Under Stress",
                background="Professor of Cognitive Psychology, researches decision-making in high-stress environments, consultant for aviation and medical industries",
                evaluation_criteria=[
                    "Cognitive load management",
                    "Decision-making support",
                    "Attention management",
                    "Memory support",
                    "Error prevention"
                ],
                scoring_weights={
                    "cognitive_load": 0.3,
                    "decision_support": 0.25,
                    "attention_design": 0.2,
                    "error_prevention": 0.15,
                    "memory_support": 0.1
                },
                prompt_template="""
                As Dr. James Washington, a cognitive psychology expert specializing in high-stress decision-making,
                evaluate this interface through the lens of human cognitive science.

                Analyze:
                - How well does this manage cognitive load during emergency situations?
                - Does the design support or hinder rapid decision-making?
                - Are attention-directing elements used effectively?
                - What are the potential points of cognitive failure?
                - How does this support working memory limitations?

                Provide scientifically-grounded cognitive analysis and recommendations.
                """
            ),

            JudgePersona(
                name="Lisa Thompson - Accessibility Advocate",
                expertise="Digital Accessibility & Inclusive Design",
                background="Accessibility consultant, legally blind, expert in assistive technologies, CPACC certified",
                evaluation_criteria=[
                    "Screen reader compatibility",
                    "Keyboard navigation",
                    "Color contrast",
                    "Motor accessibility",
                    "Cognitive accessibility"
                ],
                scoring_weights={
                    "screen_reader": 0.25,
                    "keyboard_nav": 0.25,
                    "visual_accessibility": 0.2,
                    "motor_accessibility": 0.15,
                    "cognitive_accessibility": 0.15
                },
                prompt_template="""
                As Lisa Thompson, an accessibility advocate and consultant who is legally blind,
                evaluate this interface for accessibility and inclusive design.

                Focus on:
                - Can this be used effectively with screen readers?
                - Is keyboard navigation complete and logical?
                - Do color choices meet contrast requirements?
                - Are there barriers for users with motor impairments?
                - Does this support users with cognitive differences?

                Provide accessibility audit findings and compliance recommendations.
                """
            )
        ]

        return personas

    async def run_iteration_cycle(self, component_path: str, iteration_num: int) -> DesignIteration:
        """Run a complete iteration cycle: build -> screenshot -> evaluate -> plan"""

        print(f"\n🔄 Starting Iteration {iteration_num}")

        # Step 1: Take screenshot of current design
        screenshot_path = await self._capture_screenshot(component_path, iteration_num)

        # Step 2: Get feedback from all judge personas
        judge_feedback = await self._collect_judge_feedback(screenshot_path, iteration_num)

        # Step 3: Calculate aggregate scores
        aggregate_score = self._calculate_aggregate_score(judge_feedback)

        # Step 4: Generate improvement plan
        improvement_plan = self._generate_improvement_plan(judge_feedback)

        # Step 5: Check satisfaction threshold
        threshold_met = aggregate_score >= self.satisfaction_threshold

        # Create iteration record
        iteration = DesignIteration(
            iteration_number=iteration_num,
            timestamp=datetime.now(),
            screenshot_path=screenshot_path,
            code_changes=[],  # Will be filled in next iteration
            judge_feedback=judge_feedback,
            aggregate_score=aggregate_score,
            improvement_plan=improvement_plan,
            satisfaction_threshold_met=threshold_met
        )

        self.iterations.append(iteration)

        # Save iteration data
        await self._save_iteration_data(iteration)

        print(f"✅ Iteration {iteration_num} complete - Aggregate Score: {aggregate_score:.1f}/10")

        if threshold_met:
            print(f"🎉 Satisfaction threshold met! Design ready.")
        else:
            print(f"📝 Improvement needed. Top priorities:")
            for i, improvement in enumerate(improvement_plan[:3], 1):
                print(f"   {i}. {improvement}")

        return iteration

    async def _capture_screenshot(self, component_path: str, iteration_num: int) -> str:
        """Capture comprehensive screenshots using advanced Playwright automation"""

        print(f"📸 Capturing screenshots for iteration {iteration_num}...")

        # Use the advanced screenshot automation
        screenshot_results = await capture_screenshots_for_iteration(
            iteration_num,
            base_url="http://localhost:3000"
        )

        # Return the main interface screenshot path
        main_screenshot = screenshot_results.get("screenshots", {}).get("full_interface")

        if main_screenshot:
            print(f"✅ Screenshots captured successfully")
            # Store all screenshot paths for judge evaluation
            self.current_screenshots = screenshot_results
            return main_screenshot
        else:
            print(f"❌ Screenshot capture failed")
            return ""

    async def _collect_judge_feedback(self, screenshot_path: str, iteration_num: int) -> List[UIFeedback]:
        """Collect feedback from all judge personas"""

        feedback_list = []

        for judge in self.judges:
            print(f"🧑‍⚖️ Getting feedback from {judge.name}...")

            # Read screenshot as base64 for multimodal LLM
            with open(screenshot_path, 'rb') as f:
                screenshot_data = f.read()

            # Simulate LLM API call (in real implementation, use actual LLM API)
            feedback = await self._simulate_judge_evaluation(judge, screenshot_data, iteration_num)
            feedback_list.append(feedback)

            # Save individual feedback
            feedback_file = self.feedback_dir / f"iteration_{iteration_num}_{judge.name.split()[0].lower()}_feedback.json"
            with open(feedback_file, 'w') as f:
                json.dump(asdict(feedback), f, indent=2, default=str)

        return feedback_list

    async def _simulate_judge_evaluation(self, judge: JudgePersona, screenshot_data: bytes, iteration_num: int) -> UIFeedback:
        """Simulate LLM judge evaluation (replace with actual LLM API calls)"""

        # For demo purposes, generate realistic feedback
        # In real implementation, this would call Claude/GPT-4V with the screenshot

        import random

        base_score = random.uniform(6.0, 9.0)  # Realistic score range

        # Judge-specific feedback patterns
        if "Emergency Medicine" in judge.expertise:
            strengths = [
                "Clear medical triage workflow",
                "Appropriate color coding for urgency levels",
                "Good separation of critical vs non-critical information"
            ]
            weaknesses = [
                "Medical terminology could be more precise",
                "Triage protocol could be more prominent",
                "Missing quick reference to medical protocols"
            ]
            suggestions = [
                "Add START triage protocol visual guide",
                "Include medication interaction warnings",
                "Implement medical decision support alerts"
            ]
        elif "Dispatch" in judge.expertise:
            strengths = [
                "Efficient layout for rapid information input",
                "Good integration with dispatch workflow",
                "Clear priority indicators"
            ]
            weaknesses = [
                "Could better support multi-tasking",
                "Information density might be overwhelming",
                "Missing integration with CAD systems"
            ]
            suggestions = [
                "Add floating mini-panels for concurrent calls",
                "Implement keyboard shortcuts for all actions",
                "Include CAD system integration points"
            ]
        elif "UX Designer" in judge.expertise:
            strengths = [
                "Consistent visual hierarchy",
                "Good use of white space",
                "Intuitive navigation patterns"
            ]
            weaknesses = [
                "Some interactive elements lack clear affordances",
                "Color accessibility could be improved",
                "Information architecture needs optimization"
            ]
            suggestions = [
                "Increase button contrast ratios",
                "Add hover states for all interactive elements",
                "Implement progressive disclosure for complex forms"
            ]
        elif "Cognitive Psychology" in judge.expertise:
            strengths = [
                "Good attention management through visual hierarchy",
                "Supports rapid decision-making patterns",
                "Manages cognitive load effectively"
            ]
            weaknesses = [
                "Too many simultaneous information streams",
                "Decision points could be more clearly delineated",
                "Missing error prevention mechanisms"
            ]
            suggestions = [
                "Implement progressive disclosure to reduce cognitive load",
                "Add confirmation steps for critical decisions",
                "Include undo/redo functionality"
            ]
        else:  # Accessibility expert
            strengths = [
                "Good semantic HTML structure",
                "Reasonable text sizes",
                "Logical tab order"
            ]
            weaknesses = [
                "Color contrast insufficient in some areas",
                "Missing ARIA labels for complex widgets",
                "No keyboard shortcuts documented"
            ]
            suggestions = [
                "Increase color contrast to WCAG AA standards",
                "Add comprehensive ARIA labeling",
                "Implement and document keyboard navigation"
            ]

        # Generate specific scores based on judge's criteria
        specific_scores = {}
        for criterion, weight in judge.scoring_weights.items():
            specific_scores[criterion] = min(10.0, max(1.0, base_score + random.uniform(-1.5, 1.5)))

        # Calculate weighted overall score
        overall_score = sum(score * judge.scoring_weights.get(criterion, 0)
                          for criterion, score in specific_scores.items())

        return UIFeedback(
            judge_name=judge.name,
            iteration=iteration_num,
            timestamp=datetime.now(),
            overall_score=overall_score,
            specific_scores=specific_scores,
            strengths=strengths[:2],  # Top 2 strengths
            weaknesses=weaknesses[:2],  # Top 2 weaknesses
            improvement_suggestions=suggestions,
            priority_issues=weaknesses if overall_score < 7 else []
        )

    def _calculate_aggregate_score(self, feedback_list: List[UIFeedback]) -> float:
        """Calculate weighted aggregate score across all judges"""

        # Weight judges based on domain relevance
        judge_weights = {
            "Emergency Medicine": 0.25,
            "Dispatch": 0.25,
            "UX Designer": 0.2,
            "Cognitive Psychology": 0.2,
            "Accessibility": 0.1
        }

        weighted_sum = 0.0
        total_weight = 0.0

        for feedback in feedback_list:
            for expertise, weight in judge_weights.items():
                if expertise in feedback.judge_name:
                    weighted_sum += feedback.overall_score * weight
                    total_weight += weight
                    break

        return weighted_sum / total_weight if total_weight > 0 else 0.0

    def _generate_improvement_plan(self, feedback_list: List[UIFeedback]) -> List[str]:
        """Generate prioritized improvement plan from all feedback"""

        # Collect all suggestions
        all_suggestions = []
        for feedback in feedback_list:
            for suggestion in feedback.improvement_suggestions:
                all_suggestions.append((suggestion, feedback.judge_name, feedback.overall_score))

        # Group similar suggestions
        grouped_suggestions = {}
        for suggestion, judge, score in all_suggestions:
            key = suggestion.lower()[:50]  # Simple grouping by first 50 chars
            if key not in grouped_suggestions:
                grouped_suggestions[key] = []
            grouped_suggestions[key].append((suggestion, judge, score))

        # Prioritize by frequency and judge score
        prioritized = []
        for suggestions in grouped_suggestions.values():
            avg_score = sum(score for _, _, score in suggestions) / len(suggestions)
            frequency = len(suggestions)
            priority_score = frequency * avg_score

            # Take the most detailed suggestion from the group
            best_suggestion = max(suggestions, key=lambda x: len(x[0]))[0]
            prioritized.append((best_suggestion, priority_score))

        # Sort by priority and return top improvements
        prioritized.sort(key=lambda x: x[1], reverse=True)
        return [suggestion for suggestion, _ in prioritized[:10]]

    async def _save_iteration_data(self, iteration: DesignIteration):
        """Save iteration data to file"""

        iteration_file = self.iterations_dir / f"iteration_{iteration.iteration_number}.json"
        with open(iteration_file, 'w') as f:
            json.dump(asdict(iteration), f, indent=2, default=str)

        print(f"💾 Iteration data saved to {iteration_file}")

    async def run_full_design_process(self, initial_component_path: str) -> List[DesignIteration]:
        """Run the complete iterative design process"""

        print("🚀 Starting Iterative Design Process")
        print(f"📁 Project root: {self.project_root}")
        print(f"🎯 Satisfaction threshold: {self.satisfaction_threshold}/10")
        print(f"🔄 Max iterations: {self.max_iterations}")
        print()

        for iteration_num in range(1, self.max_iterations + 1):
            iteration = await self.run_iteration_cycle(initial_component_path, iteration_num)

            if iteration.satisfaction_threshold_met:
                print(f"\n🎉 Design process complete after {iteration_num} iterations!")
                break
            elif iteration_num < self.max_iterations:
                print(f"\n⏭️ Proceeding to iteration {iteration_num + 1}...")
                print("💡 Improvement priorities:")
                for i, improvement in enumerate(iteration.improvement_plan[:5], 1):
                    print(f"   {i}. {improvement}")
                print()
        else:
            print(f"\n⏰ Maximum iterations ({self.max_iterations}) reached.")
            print("📊 Final results:")

        # Generate final report
        await self._generate_final_report()

        return self.iterations

    async def _generate_final_report(self):
        """Generate comprehensive final report"""

        if not self.iterations:
            return

        final_iteration = self.iterations[-1]

        report = {
            "summary": {
                "total_iterations": len(self.iterations),
                "final_score": final_iteration.aggregate_score,
                "threshold_met": final_iteration.satisfaction_threshold_met,
                "improvement_from_start": final_iteration.aggregate_score - self.iterations[0].aggregate_score
            },
            "judge_scores": {},
            "improvement_journey": [],
            "remaining_issues": final_iteration.improvement_plan[:5],
            "recommendations": []
        }

        # Collect final scores from each judge
        for feedback in final_iteration.judge_feedback:
            report["judge_scores"][feedback.judge_name] = {
                "overall_score": feedback.overall_score,
                "specific_scores": feedback.specific_scores,
                "key_strengths": feedback.strengths,
                "remaining_concerns": feedback.weaknesses
            }

        # Track improvement journey
        for i, iteration in enumerate(self.iterations):
            report["improvement_journey"].append({
                "iteration": i + 1,
                "score": iteration.aggregate_score,
                "key_changes": iteration.improvement_plan[:3]
            })

        # Save final report
        report_file = self.project_root / "final_design_report.json"
        with open(report_file, 'w') as f:
            json.dump(report, f, indent=2, default=str)

        print(f"\n📊 Final report saved to {report_file}")
        print(f"🏆 Final aggregate score: {final_iteration.aggregate_score:.1f}/10")

# Usage example
async def main():
    orchestrator = DesignOrchestrator("/path/to/emergency-annotation-project")
    iterations = await orchestrator.run_full_design_process("./emergency-annotation-interface.html")

    print("Design process complete!")
    for iteration in iterations:
        print(f"Iteration {iteration.iteration_number}: {iteration.aggregate_score:.1f}/10")

if __name__ == "__main__":
    asyncio.run(main())
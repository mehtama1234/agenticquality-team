#!/usr/bin/env python3
"""
Emergency Annotation Interface - First Evaluation Cycle
=======================================================

This script starts the Next.js development server and runs the first
evaluation cycle using our LLM judge personas and Playwright automation.
"""

import asyncio
import os
import subprocess
import signal
import time
import sys
from pathlib import Path
from design_orchestrator import DesignOrchestrator

class EvaluationRunner:
    def __init__(self):
        self.project_root = Path(__file__).parent
        self.dev_server_process = None
        self.orchestrator = DesignOrchestrator(str(self.project_root))

    async def start_dev_server(self):
        """Start the Next.js development server"""
        print("🚀 Starting Next.js development server...")

        try:
            # Change to project directory
            os.chdir(self.project_root)

            # Start the dev server
            self.dev_server_process = subprocess.Popen(
                ["npm", "run", "dev"],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )

            # Wait for server to start
            print("⏳ Waiting for server to start...")
            await asyncio.sleep(10)  # Give the server time to start

            # Check if server is running
            result = subprocess.run(
                ["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "http://localhost:3000"],
                capture_output=True,
                text=True
            )

            if result.returncode == 0 and result.stdout == "200":
                print("✅ Development server is running at http://localhost:3000")
                return True
            else:
                print("❌ Failed to start development server")
                return False

        except Exception as e:
            print(f"❌ Error starting development server: {e}")
            return False

    def stop_dev_server(self):
        """Stop the development server"""
        if self.dev_server_process:
            print("🛑 Stopping development server...")
            self.dev_server_process.terminate()
            try:
                self.dev_server_process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.dev_server_process.kill()
                self.dev_server_process.wait()
            print("✅ Development server stopped")

    async def check_dependencies(self):
        """Check if all dependencies are installed"""
        print("🔍 Checking dependencies...")

        # Check npm packages
        if not (self.project_root / "node_modules").exists():
            print("📦 Installing npm dependencies...")
            result = subprocess.run(["npm", "install"], capture_output=True, text=True)
            if result.returncode != 0:
                print(f"❌ Failed to install npm dependencies: {result.stderr}")
                return False
            print("✅ npm dependencies installed")

        # Check Python packages
        try:
            import playwright
            print("✅ Playwright is available")
        except ImportError:
            print("❌ Playwright not found. Install with: pip install playwright")
            print("   Also run: playwright install")
            return False

        return True

    async def run_first_evaluation(self):
        """Run the complete first evaluation cycle"""
        print("\n" + "="*60)
        print("🎯 EMERGENCY ANNOTATION INTERFACE - FIRST EVALUATION")
        print("="*60)

        try:
            # Check dependencies
            if not await self.check_dependencies():
                return False

            # Start development server
            if not await self.start_dev_server():
                return False

            # Run the first iteration
            print("\n🔄 Starting first evaluation iteration...")
            iteration = await self.orchestrator.run_iteration_cycle(
                component_path="http://localhost:3000",
                iteration_num=1
            )

            # Display results
            self.display_evaluation_results(iteration)

            return True

        except KeyboardInterrupt:
            print("\n⚠️ Evaluation interrupted by user")
            return False
        except Exception as e:
            print(f"\n❌ Evaluation failed: {e}")
            return False
        finally:
            self.stop_dev_server()

    def display_evaluation_results(self, iteration):
        """Display the evaluation results in a formatted way"""
        print("\n" + "="*60)
        print("📊 FIRST EVALUATION RESULTS")
        print("="*60)

        print(f"🏆 Overall Score: {iteration.aggregate_score:.1f}/10")
        print(f"🎯 Threshold Met: {'✅ YES' if iteration.satisfaction_threshold_met else '❌ NO'}")
        print(f"📸 Screenshots: {len(getattr(self.orchestrator, 'current_screenshots', {}).get('screenshots', {}))}")

        print("\n👥 JUDGE FEEDBACK SUMMARY:")
        print("-" * 40)

        for feedback in iteration.judge_feedback:
            print(f"\n🧑‍⚖️ {feedback.judge_name}")
            print(f"   Score: {feedback.overall_score:.1f}/10")
            print(f"   Strengths: {', '.join(feedback.strengths[:2])}")
            print(f"   Concerns: {', '.join(feedback.weaknesses[:2])}")

        print("\n🔧 TOP IMPROVEMENT PRIORITIES:")
        print("-" * 40)
        for i, improvement in enumerate(iteration.improvement_plan[:5], 1):
            print(f"{i}. {improvement}")

        print(f"\n💾 Detailed results saved to: {self.project_root}/iterations/")
        print(f"📸 Screenshots saved to: {self.project_root}/screenshots/")
        print(f"📋 Feedback saved to: {self.project_root}/feedback/")

        if iteration.satisfaction_threshold_met:
            print("\n🎉 CONGRATULATIONS! The interface meets our quality standards!")
        else:
            print(f"\n📈 NEXT STEPS: Address the priority improvements above")
            print("   Then run the next iteration cycle to improve the score")

    async def run_complete_process(self):
        """Run the complete iterative design process"""
        print("\n" + "="*60)
        print("🚀 COMPLETE ITERATIVE DESIGN PROCESS")
        print("="*60)

        try:
            # Check dependencies
            if not await self.check_dependencies():
                return False

            # Start development server
            if not await self.start_dev_server():
                return False

            # Run the complete process
            iterations = await self.orchestrator.run_full_design_process(
                initial_component_path="http://localhost:3000"
            )

            print(f"\n🏁 Design process completed with {len(iterations)} iterations")
            return True

        except KeyboardInterrupt:
            print("\n⚠️ Process interrupted by user")
            return False
        except Exception as e:
            print(f"\n❌ Process failed: {e}")
            return False
        finally:
            self.stop_dev_server()

def signal_handler(signum, frame):
    """Handle Ctrl+C gracefully"""
    print("\n⚠️ Received interrupt signal. Cleaning up...")
    sys.exit(0)

async def main():
    """Main entry point"""
    signal.signal(signal.SIGINT, signal_handler)

    runner = EvaluationRunner()

    print("Choose evaluation mode:")
    print("1. Run first evaluation cycle only")
    print("2. Run complete iterative design process")
    print("3. Exit")

    choice = input("\nEnter your choice (1-3): ").strip()

    if choice == "1":
        success = await runner.run_first_evaluation()
    elif choice == "2":
        success = await runner.run_complete_process()
    elif choice == "3":
        print("👋 Goodbye!")
        return
    else:
        print("❌ Invalid choice")
        return

    if success:
        print("\n✅ Evaluation completed successfully!")
    else:
        print("\n❌ Evaluation failed")

if __name__ == "__main__":
    asyncio.run(main())
#!/usr/bin/env python3
"""
Detailed analysis of key RUBY project files to understand dashboard opportunities
"""

import pandas as pd
import numpy as np
from datetime import datetime
import json
import warnings
warnings.filterwarnings('ignore')

def analyze_ruby_tracker_detailed():
    """Detailed analysis of the main Ruby Tracker file"""
    file_path = "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_RUBY_LLM_Delivery/Isaac_RUBY_LLM_Delivery/03_Project Execution_Ruby/Ruby Tracker.xlsx"

    print("=== RUBY TRACKER DETAILED ANALYSIS ===\n")

    try:
        # Analyze key sheets

        # 1. Form signup data
        print("--- WORKER ONBOARDING DATA ---")
        signup_df = pd.read_excel(file_path, sheet_name='formSIGNup_main')
        print(f"Total worker signups: {len(signup_df)}")
        print(f"Columns: {signup_df.columns.tolist()}")

        if 'Status (Pass = valid graders)' in signup_df.columns:
            status_counts = signup_df['Status (Pass = valid graders)'].value_counts()
            print(f"Status distribution: {status_counts.to_dict()}")

        # Check certification data
        cert_cols = [col for col in signup_df.columns if 'cert' in col.lower()]
        print(f"Certification-related columns: {cert_cols}")

        # 2. Task Level Scores
        print("\n--- TASK SCORING DATA ---")
        scores_df = pd.read_excel(file_path, sheet_name='Client_Tasks_LevelScores')
        print(f"Total task scores: {len(scores_df)}")
        print(f"Columns: {scores_df.columns.tolist()}")

        if 'Task Score (%)' in scores_df.columns:
            scores = pd.to_numeric(scores_df['Task Score (%)'], errors='coerce')
            print(f"Score statistics:")
            print(f"  Mean: {scores.mean():.2f}%")
            print(f"  Median: {scores.median():.2f}%")
            print(f"  Min: {scores.min():.2f}%")
            print(f"  Max: {scores.max():.2f}%")
            print(f"  Std Dev: {scores.std():.2f}%")

            # Score distribution
            score_bins = pd.cut(scores, bins=[0, 50, 70, 80, 90, 100], labels=['<50%', '50-70%', '70-80%', '80-90%', '90-100%'])
            print(f"Score distribution: {score_bins.value_counts().to_dict()}")

        # 3. Production data
        print("\n--- PRODUCTION DATA ---")
        prod_df = pd.read_excel(file_path, sheet_name='TagVProd')
        print(f"Production workers: {len(prod_df)}")
        print(f"Columns: {prod_df.columns.tolist()}")

        if 'Submissions' in prod_df.columns:
            submissions = pd.to_numeric(prod_df['Submissions'], errors='coerce')
            print(f"Submission statistics:")
            print(f"  Total submissions: {submissions.sum()}")
            print(f"  Average per worker: {submissions.mean():.2f}")
            print(f"  Top performers: {submissions.nlargest(5).tolist()}")

        # 4. Analyst spot check data
        print("\n--- QUALITY ASSURANCE DATA ---")
        qa_df = pd.read_excel(file_path, sheet_name='Isaac_RubyAnalystSpotcheck')
        print(f"QA records: {len(qa_df)}")
        print(f"Columns: {qa_df.columns.tolist()}")

        if 'No error hits %' in qa_df.columns:
            qa_scores = pd.to_numeric(qa_df['No error hits %'], errors='coerce')
            print(f"QA accuracy statistics:")
            print(f"  Mean accuracy: {qa_scores.mean():.2f}%")
            print(f"  Workers with >90% accuracy: {(qa_scores > 90).sum()}")
            print(f"  Workers with <70% accuracy: {(qa_scores < 70).sum()}")

        return {
            'signup_count': len(signup_df),
            'task_scores': len(scores_df),
            'production_workers': len(prod_df),
            'qa_records': len(qa_df),
            'has_temporal_data': True,
            'has_worker_management': True,
            'has_quality_tracking': True,
            'has_certification_tracking': True
        }

    except Exception as e:
        print(f"Error analyzing Ruby Tracker: {e}")
        return {}

def analyze_payment_data():
    """Analyze payment and workforce data across months"""
    print("\n=== PAYMENT AND WORKFORCE ANALYSIS ===\n")

    payment_dir = "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_RUBY_LLM_Delivery/Isaac_RUBY_LLM_Delivery/03_Project Execution_Ruby/Payment"
    payment_files = [
        "03_2024.xlsx", "04_2024.xlsx", "05_2024.xlsx",
        "06_2025.xlsx", "07_2024.xlsx", "08_2024.xlsx"
    ]

    payment_summary = {}

    for file in payment_files:
        file_path = f"{payment_dir}/{file}"
        try:
            # Try to read different sheet patterns
            xl_file = pd.ExcelFile(file_path)
            sheets = xl_file.sheet_names

            month_data = {'file': file, 'sheets': sheets}

            # Look for Centific reports (main production data)
            centific_sheets = [s for s in sheets if 'centific' in s.lower()]
            if centific_sheets:
                df = pd.read_excel(file_path, sheet_name=centific_sheets[0])
                month_data['workers'] = len(df['fullname'].unique()) if 'fullname' in df.columns else 0
                month_data['total_records'] = len(df)

                # Look for revenue/payment data
                if 'Total Salary' in df.columns:
                    total_payment = pd.to_numeric(df['Total Salary'], errors='coerce').sum()
                    month_data['total_payment'] = total_payment

            payment_summary[file] = month_data
            print(f"{file}: {month_data.get('workers', 0)} workers, {month_data.get('total_records', 0)} records")

        except Exception as e:
            print(f"Error analyzing {file}: {e}")

    return payment_summary

def analyze_certification_status():
    """Analyze certification and practice status"""
    print("\n=== CERTIFICATION AND TRAINING ANALYSIS ===\n")

    file_path = "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_RUBY_LLM_Delivery/Isaac_RUBY_LLM_Delivery/03_Project Execution_Ruby/Ruby Practice & Certification Status.xlsx"

    try:
        df = pd.read_excel(file_path, sheet_name='Main')
        print(f"Total workers in certification tracking: {len(df)}")

        # Practice completion
        if 'Practice Tasks Status' in df.columns:
            practice_status = df['Practice Tasks Status'].value_counts()
            print(f"Practice task completion: {practice_status.to_dict()}")

        # Certification completion
        if 'Cert Tasks Status' in df.columns:
            cert_status = df['Cert Tasks Status'].value_counts()
            print(f"Certification completion: {cert_status.to_dict()}")

        # Domain distribution
        if 'Domain selected to' in df.columns:
            domain_dist = df['Domain selected to'].value_counts()
            print(f"Domain distribution: {domain_dist.to_dict()}")

        return {
            'total_workers': len(df),
            'practice_data': True,
            'certification_data': True,
            'domain_tracking': True
        }

    except Exception as e:
        print(f"Error analyzing certification data: {e}")
        return {}

def analyze_task_level_scores():
    """Analyze the detailed task-level scoring data"""
    print("\n=== TASK-LEVEL SCORING ANALYSIS ===\n")

    file_path = "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_RUBY_LLM_Delivery/Isaac_RUBY_LLM_Delivery/02_Project Planning_Ruby/From Client/Analyst - Task Level Scores _data.xlsx"

    try:
        df = pd.read_excel(file_path)
        print(f"Total task evaluations: {len(df)}")
        print(f"Unique workers: {df['full_name'].nunique()}")
        print(f"Unique tasks: {df['Item.Meta.Name'].nunique()}")

        # Score analysis
        scores = pd.to_numeric(df['Task Score (%)'], errors='coerce')

        # Worker performance analysis
        worker_performance = df.groupby('full_name')['Task Score (%)'].agg(['mean', 'count', 'std']).round(2)
        print(f"\nTop 5 performers (by average score):")
        top_performers = worker_performance.sort_values('mean', ascending=False).head()
        print(top_performers)

        # Task difficulty analysis
        task_difficulty = df.groupby('Item.Meta.Name')['Task Score (%)'].agg(['mean', 'count', 'std']).round(2)
        print(f"\nMost challenging tasks (lowest average scores):")
        challenging_tasks = task_difficulty.sort_values('mean').head()
        print(challenging_tasks)

        return {
            'total_evaluations': len(df),
            'unique_workers': df['full_name'].nunique(),
            'unique_tasks': df['Item.Meta.Name'].nunique(),
            'score_range': [scores.min(), scores.max()],
            'has_worker_performance': True,
            'has_task_difficulty': True
        }

    except Exception as e:
        print(f"Error analyzing task scores: {e}")
        return {}

def compare_with_emerald_project():
    """Compare RUBY project characteristics with typical Emerald patterns"""
    print("\n=== RUBY vs EMERALD PROJECT COMPARISON ===\n")

    ruby_characteristics = {
        'project_type': 'RLHF (Reinforcement Learning from Human Feedback)',
        'focus': 'LLM response evaluation and preference ranking',
        'worker_management': 'Extensive certification and training tracking',
        'quality_assurance': 'Multi-level QA with analyst spot checks',
        'temporal_scope': 'Long-term project (2024-2025) with monthly tracking',
        'payment_structure': 'Monthly payment cycles with detailed hour tracking',
        'data_granularity': 'Task-level scoring with detailed performance metrics',
        'certification_process': 'Multi-stage certification with domain specialization',
        'unique_features': [
            'Apple Connect ID integration',
            'Domain-specific certification',
            'RLHF guidelines compliance',
            'Preference ranking evaluation',
            'Live training sessions',
            'Escalation query tracking'
        ]
    }

    print("RUBY Project Unique Characteristics:")
    for key, value in ruby_characteristics.items():
        if isinstance(value, list):
            print(f"{key.replace('_', ' ').title()}:")
            for item in value:
                print(f"  - {item}")
        else:
            print(f"{key.replace('_', ' ').title()}: {value}")

    return ruby_characteristics

def identify_dashboard_opportunities():
    """Identify specific dashboard opportunities for RUBY project"""
    print("\n=== DASHBOARD OPPORTUNITIES FOR RUBY PROJECT ===\n")

    opportunities = {
        'Worker Lifecycle Dashboard': {
            'description': 'Track worker journey from signup to certification to production',
            'data_sources': ['formSIGNup_main', 'Ruby Practice & Certification Status', 'TagVProd'],
            'key_metrics': [
                'Signup to certification completion time',
                'Certification pass rates by domain',
                'Worker progression through stages',
                'Drop-off rates at each stage'
            ],
            'unique_value': 'Unlike Emerald, RUBY has detailed certification tracking'
        },

        'RLHF Quality Dashboard': {
            'description': 'Monitor RLHF-specific quality metrics and response evaluation',
            'data_sources': ['Client_Tasks_LevelScores', 'Isaac_RubyAnalystSpotcheck', 'supposedly answer key'],
            'key_metrics': [
                'Task-level scoring distributions',
                'Response preference accuracy',
                'Guideline compliance rates',
                'Analyst spot-check results'
            ],
            'unique_value': 'RLHF-specific metrics not present in typical annotation projects'
        },

        'Domain Expertise Dashboard': {
            'description': 'Track performance and certification across different LLM domains',
            'data_sources': ['Ruby Designation', 'SelectedGraders', 'Domain performance data'],
            'key_metrics': [
                'Performance by domain specialization',
                'Cross-domain worker mobility',
                'Domain-specific quality patterns',
                'Expert vs novice performance gaps'
            ],
            'unique_value': 'Domain specialization tracking unique to LLM evaluation projects'
        },

        'Training Effectiveness Dashboard': {
            'description': 'Measure effectiveness of training programs and live sessions',
            'data_sources': ['Certification scores', 'Live session attendance', 'Practice task data'],
            'key_metrics': [
                'Training completion to performance correlation',
                'Live session impact on scores',
                'Practice task effectiveness',
                'Guideline clarification impact'
            ],
            'unique_value': 'Comprehensive training tracking not typically found in other projects'
        },

        'Financial Operations Dashboard': {
            'description': 'Track project economics with detailed payment and forecasting',
            'data_sources': ['Monthly payment files', 'Ruby Forecasts', 'Revenue tracking'],
            'key_metrics': [
                'Monthly payment trends',
                'Worker productivity vs cost',
                'Forecast accuracy',
                'Revenue per domain'
            ],
            'unique_value': 'Detailed financial tracking with forecasting capabilities'
        },

        'Escalation and Issues Dashboard': {
            'description': 'Track and resolve project issues and escalations',
            'data_sources': ['RLHF Escalation Queries', 'OneForma Red Flagged Notes'],
            'key_metrics': [
                'Escalation volume and trends',
                'Resolution times',
                'Issue category analysis',
                'Worker support requests'
            ],
            'unique_value': 'Structured escalation tracking for complex LLM evaluation tasks'
        }
    }

    for dashboard_name, details in opportunities.items():
        print(f"--- {dashboard_name} ---")
        print(f"Description: {details['description']}")
        print(f"Key Metrics: {', '.join(details['key_metrics'])}")
        print(f"Unique Value: {details['unique_value']}")
        print()

    return opportunities

def main():
    print("Starting detailed RUBY project analysis...\n")

    # Run detailed analyses
    tracker_analysis = analyze_ruby_tracker_detailed()
    payment_analysis = analyze_payment_data()
    cert_analysis = analyze_certification_status()
    task_analysis = analyze_task_level_scores()

    # Compare with Emerald
    project_comparison = compare_with_emerald_project()

    # Identify dashboard opportunities
    dashboard_ops = identify_dashboard_opportunities()

    print("\n=== SUMMARY RECOMMENDATIONS ===")
    print("The RUBY project presents significant opportunities for specialized dashboards that differ from Emerald:")
    print("1. Focus on RLHF-specific workflows and metrics")
    print("2. Comprehensive worker lifecycle management")
    print("3. Domain expertise and specialization tracking")
    print("4. Training effectiveness measurement")
    print("5. Financial forecasting and payment management")
    print("6. Issue escalation and resolution tracking")

    print("\nThese dashboards would provide unique insights not available in general annotation projects.")

if __name__ == "__main__":
    main()
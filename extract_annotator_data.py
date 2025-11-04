#!/usr/bin/env python3
"""
Annotator Certification and Training Data Extraction Script
for Isaac Emerald Project Analysis
"""

import json
import csv
import os
import re
from collections import defaultdict, Counter
from datetime import datetime
import pandas as pd
from pathlib import Path

def extract_annotator_data_from_csv(csv_file_path):
    """Extract annotator performance data from QM CSV file"""
    annotator_data = []

    try:
        # Try different encodings
        encodings = ['utf-8-sig', 'utf-8', 'latin-1', 'cp1252']
        for encoding in encodings:
            try:
                with open(csv_file_path, 'r', encoding=encoding) as file:
                    reader = csv.DictReader(file)
                    for row in reader:
                        if 'grader_id' in row and row['grader_id']:
                            data_point = {
                                'annotator_id': row.get('grader_id', ''),
                                'confidence_level': row.get('confidence_level', ''),
                                'function_error': row.get('function_error', ''),
                                'prompt_error': row.get('prompt_error', ''),
                                'response_error': row.get('response_error', ''),
                                'qa_comment': row.get('qa_comment', ''),
                                'error': row.get('error', ''),
                                'task_complexity': 'High' if row.get('confidence_level') == 'High' else 'Medium',
                                'timestamp': None  # CSV doesn't have timestamps
                            }
                            annotator_data.append(data_point)
                    break
            except UnicodeDecodeError:
                continue
    except Exception as e:
        print(f"Error reading CSV file {csv_file_path}: {e}")

    return annotator_data

def extract_annotator_data_from_json(json_file_path):
    """Extract annotator data from JSON delivery files"""
    annotator_data = []

    try:
        # Try different encodings
        encodings = ['utf-8-sig', 'utf-8', 'latin-1', 'cp1252']
        data = None

        for encoding in encodings:
            try:
                with open(json_file_path, 'r', encoding=encoding) as file:
                    data = json.load(file)
                    break
            except (UnicodeDecodeError, json.JSONDecodeError):
                continue

        if data is None:
            return annotator_data

        # Extract date from filename if possible
        filename = os.path.basename(json_file_path)
        date_match = re.search(r'\[(\d{4}-\d{2}-\d{2})\]', filename)
        file_date = date_match.group(1) if date_match else None

        if isinstance(data, list):
            for item in data:
                if 'notes' in item and 'annotator_ids' in item['notes']:
                    for annotator_id in item['notes']['annotator_ids']:
                        # Determine task complexity based on content
                        complexity = 'Medium'
                        if 'messages' in item:
                            content_length = sum(len(msg.get('content', '')) for msg in item['messages'] if msg.get('content'))
                            if content_length > 500:
                                complexity = 'High'
                            elif content_length < 100:
                                complexity = 'Low'

                        data_point = {
                            'annotator_id': str(annotator_id),
                            'deliverable_id': item.get('deliverable_id', ''),
                            'task_complexity': complexity,
                            'file_date': file_date,
                            'file_path': json_file_path,
                            'has_tool_calls': any('tool_calls' in msg for msg in item.get('messages', []) if isinstance(msg, dict)),
                            'message_count': len(item.get('messages', [])),
                            'tools_used': len(item.get('tools', []))
                        }
                        annotator_data.append(data_point)
    except Exception as e:
        print(f"Error reading JSON file {json_file_path}: {e}")

    return annotator_data

def analyze_annotator_performance():
    """Main analysis function to extract and process annotator data"""

    base_path = "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_Emerald_FineTuning_Delivery"

    # Extract data from CSV files
    print("Extracting data from CSV files...")
    csv_data = []
    csv_file = os.path.join(base_path, "Isaac_Emerald_FineTuning_Delivery/20240117_Emerald_Tool Use/03_Execution_Emerald/03_QM_Emerald/parametermapping.csv")
    if os.path.exists(csv_file):
        csv_data = extract_annotator_data_from_csv(csv_file)
        print(f"Extracted {len(csv_data)} records from CSV")

    # Extract data from JSON files
    print("Extracting data from JSON files...")
    json_data = []

    # Find all JSON files with annotator data
    for root, dirs, files in os.walk(base_path):
        for file in files:
            if file.endswith('.json') and 'centific_sft' in file:
                file_path = os.path.join(root, file)
                json_records = extract_annotator_data_from_json(file_path)
                json_data.extend(json_records)

    print(f"Extracted {len(json_data)} records from JSON files")

    # Combine and analyze data
    all_data = csv_data + json_data

    # Create comprehensive analysis
    analysis = {
        'annotator_stats': analyze_annotator_stats(all_data),
        'performance_metrics': analyze_performance_metrics(csv_data),
        'skill_progression': analyze_skill_progression(json_data),
        'quality_trends': analyze_quality_trends(csv_data),
        'certification_data': generate_certification_data(all_data)
    }

    return analysis

def analyze_annotator_stats(data):
    """Analyze basic annotator statistics"""
    annotator_counts = Counter()
    task_complexity_by_annotator = defaultdict(list)

    for record in data:
        annotator_id = record.get('annotator_id')
        if annotator_id:
            annotator_counts[annotator_id] += 1
            if 'task_complexity' in record:
                task_complexity_by_annotator[annotator_id].append(record['task_complexity'])

    stats = {
        'total_annotators': len(annotator_counts),
        'total_tasks': sum(annotator_counts.values()),
        'top_performers': dict(annotator_counts.most_common(10)),
        'complexity_distribution': {}
    }

    for annotator_id, complexities in task_complexity_by_annotator.items():
        complexity_counts = Counter(complexities)
        stats['complexity_distribution'][annotator_id] = dict(complexity_counts)

    return stats

def analyze_performance_metrics(csv_data):
    """Analyze performance metrics from CSV quality data"""
    if not csv_data:
        return {}

    performance = defaultdict(lambda: {
        'total_tasks': 0,
        'error_counts': defaultdict(int),
        'confidence_levels': defaultdict(int),
        'quality_score': 0
    })

    for record in csv_data:
        annotator_id = record['annotator_id']
        perf = performance[annotator_id]

        perf['total_tasks'] += 1

        # Count errors
        for error_type in ['function_error', 'prompt_error', 'response_error']:
            if record.get(error_type) and 'No errors' not in record[error_type]:
                perf['error_counts'][error_type] += 1

        # Count confidence levels
        if record.get('confidence_level'):
            perf['confidence_levels'][record['confidence_level']] += 1

    # Calculate quality scores
    for annotator_id, perf in performance.items():
        total_errors = sum(perf['error_counts'].values())
        total_tasks = perf['total_tasks']
        error_rate = total_errors / total_tasks if total_tasks > 0 else 0
        perf['quality_score'] = max(0, 100 - (error_rate * 100))

    return dict(performance)

def analyze_skill_progression(json_data):
    """Analyze skill progression over time"""
    progression = defaultdict(list)

    for record in json_data:
        annotator_id = record.get('annotator_id')
        file_date = record.get('file_date')

        if annotator_id and file_date:
            progression[annotator_id].append({
                'date': file_date,
                'complexity': record.get('task_complexity', 'Medium'),
                'tools_used': record.get('tools_used', 0),
                'has_tool_calls': record.get('has_tool_calls', False)
            })

    # Sort by date for each annotator
    for annotator_id in progression:
        progression[annotator_id].sort(key=lambda x: x['date'])

    return dict(progression)

def analyze_quality_trends(csv_data):
    """Analyze quality trends and improvements"""
    if not csv_data:
        return {}

    # Group by annotator and analyze error patterns
    quality_trends = defaultdict(lambda: {
        'error_rate_trend': [],
        'confidence_trend': [],
        'improvement_indicators': []
    })

    # For this analysis, we'd need timestamps which CSV doesn't have
    # So we'll create aggregate metrics instead

    for record in csv_data:
        annotator_id = record['annotator_id']
        trends = quality_trends[annotator_id]

        # Count various error types for trend analysis
        has_errors = any(record.get(error_type) and 'No errors' not in record[error_type]
                        for error_type in ['function_error', 'prompt_error', 'response_error'])

        trends['error_rate_trend'].append(1 if has_errors else 0)

        confidence_map = {'High': 3, 'Medium': 2, 'Low': 1}
        confidence_score = confidence_map.get(record.get('confidence_level', 'Medium'), 2)
        trends['confidence_trend'].append(confidence_score)

    return dict(quality_trends)

def generate_certification_data(all_data):
    """Generate certification and training tracking data"""
    certification = {}

    annotator_ids = set(record['annotator_id'] for record in all_data if record.get('annotator_id'))

    for annotator_id in annotator_ids:
        annotator_records = [r for r in all_data if r.get('annotator_id') == annotator_id]

        # Calculate certification metrics
        total_tasks = len(annotator_records)

        # Mock certification levels based on task count and complexity
        if total_tasks >= 50:
            cert_level = 'Senior'
        elif total_tasks >= 20:
            cert_level = 'Intermediate'
        elif total_tasks >= 5:
            cert_level = 'Junior'
        else:
            cert_level = 'Trainee'

        # Calculate skill areas
        skill_areas = {
            'tool_usage': sum(1 for r in annotator_records if r.get('has_tool_calls')),
            'complex_tasks': sum(1 for r in annotator_records if r.get('task_complexity') == 'High'),
            'quality_control': 0  # Would be calculated from error rates
        }

        certification[annotator_id] = {
            'certification_level': cert_level,
            'total_tasks_completed': total_tasks,
            'skill_areas': skill_areas,
            'completion_rate': 100,  # Mock data
            'last_training_date': '2024-06-01',  # Mock data
            'next_certification_due': '2024-12-01'  # Mock data
        }

    return certification

def generate_react_dashboard_data(analysis):
    """Generate React-compatible data structure for dashboard"""

    dashboard_data = {
        'annotatorMetrics': {
            'totalAnnotators': analysis['annotator_stats']['total_annotators'],
            'totalTasks': analysis['annotator_stats']['total_tasks'],
            'averageTasksPerAnnotator': analysis['annotator_stats']['total_tasks'] / max(1, analysis['annotator_stats']['total_annotators'])
        },

        'performanceData': [
            {
                'annotatorId': annotator_id,
                'totalTasks': metrics['total_tasks'],
                'qualityScore': round(metrics['quality_score'], 2),
                'errorRate': round((sum(metrics['error_counts'].values()) / max(1, metrics['total_tasks'])) * 100, 2),
                'confidenceLevels': dict(metrics['confidence_levels'])
            }
            for annotator_id, metrics in analysis['performance_metrics'].items()
        ],

        'skillProgression': [
            {
                'annotatorId': annotator_id,
                'progressionData': [
                    {
                        'date': entry['date'],
                        'complexity': entry['complexity'],
                        'toolsUsed': entry['tools_used'],
                        'skillLevel': 3 if entry['complexity'] == 'High' else 2 if entry['complexity'] == 'Medium' else 1
                    }
                    for entry in progression
                ]
            }
            for annotator_id, progression in analysis['skill_progression'].items()
        ],

        'certificationStatus': [
            {
                'annotatorId': annotator_id,
                'level': cert['certification_level'],
                'tasksCompleted': cert['total_tasks_completed'],
                'completionRate': cert['completion_rate'],
                'skillAreas': cert['skill_areas'],
                'lastTraining': cert['last_training_date'],
                'nextCertification': cert['next_certification_due']
            }
            for annotator_id, cert in analysis['certification_data'].items()
        ],

        'qualityTrends': [
            {
                'annotatorId': annotator_id,
                'errorTrend': trends['error_rate_trend'],
                'confidenceTrend': trends['confidence_trend'],
                'averageErrorRate': round(sum(trends['error_rate_trend']) / max(1, len(trends['error_rate_trend'])) * 100, 2),
                'averageConfidence': round(sum(trends['confidence_trend']) / max(1, len(trends['confidence_trend'])), 2)
            }
            for annotator_id, trends in analysis['quality_trends'].items()
        ],

        'topPerformers': [
            {
                'annotatorId': annotator_id,
                'taskCount': count,
                'rank': idx + 1
            }
            for idx, (annotator_id, count) in enumerate(analysis['annotator_stats']['top_performers'].items())
        ],

        'trainingEffectiveness': {
            'totalCertified': len([c for c in analysis['certification_data'].values() if c['certification_level'] != 'Trainee']),
            'certificationLevels': Counter(c['certification_level'] for c in analysis['certification_data'].values()),
            'skillDistribution': {
                'toolUsage': sum(c['skill_areas']['tool_usage'] for c in analysis['certification_data'].values()),
                'complexTasks': sum(c['skill_areas']['complex_tasks'] for c in analysis['certification_data'].values()),
                'qualityControl': sum(c['skill_areas']['quality_control'] for c in analysis['certification_data'].values())
            }
        }
    }

    return dashboard_data

if __name__ == "__main__":
    print("Starting Isaac Emerald Annotator Data Extraction...")

    # Perform analysis
    analysis = analyze_annotator_performance()

    # Generate React-compatible dashboard data
    dashboard_data = generate_react_dashboard_data(analysis)

    # Save results
    output_file = "/home/anishehta/agenticquality-team/isaac_emerald_annotator_dashboard_data.json"
    with open(output_file, 'w') as f:
        json.dump(dashboard_data, f, indent=2, default=str)

    print(f"\nAnalysis complete! Dashboard data saved to: {output_file}")
    print(f"Total annotators found: {dashboard_data['annotatorMetrics']['totalAnnotators']}")
    print(f"Total tasks analyzed: {dashboard_data['annotatorMetrics']['totalTasks']}")
    print(f"Performance records: {len(dashboard_data['performanceData'])}")
    print(f"Certification records: {len(dashboard_data['certificationStatus'])}")
#!/usr/bin/env python3
"""
Validation script for Isaac Emerald annotator dashboard data
"""

import json
import os

def validate_dashboard_data():
    """Validate the extracted dashboard data structure and content"""

    data_file = "/home/anishehta/agenticquality-team/isaac_emerald_annotator_dashboard_data.json"

    if not os.path.exists(data_file):
        print("❌ Dashboard data file not found!")
        return False

    try:
        with open(data_file, 'r') as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON format: {e}")
        return False

    # Validate required top-level keys
    required_keys = [
        'annotatorMetrics', 'performanceData', 'skillProgression',
        'certificationStatus', 'qualityTrends', 'topPerformers',
        'trainingEffectiveness'
    ]

    missing_keys = [key for key in required_keys if key not in data]
    if missing_keys:
        print(f"❌ Missing required keys: {missing_keys}")
        return False

    print("✅ All required top-level keys present")

    # Validate annotatorMetrics
    metrics = data['annotatorMetrics']
    if not all(key in metrics for key in ['totalAnnotators', 'totalTasks', 'averageTasksPerAnnotator']):
        print("❌ Missing annotator metrics fields")
        return False

    print(f"✅ Annotator Metrics: {metrics['totalAnnotators']} annotators, {metrics['totalTasks']} tasks")

    # Validate performanceData structure
    if not isinstance(data['performanceData'], list):
        print("❌ performanceData should be a list")
        return False

    if data['performanceData']:
        sample_perf = data['performanceData'][0]
        perf_keys = ['annotatorId', 'totalTasks', 'qualityScore', 'errorRate', 'confidenceLevels']
        if not all(key in sample_perf for key in perf_keys):
            print("❌ Missing performance data fields")
            return False

    print(f"✅ Performance Data: {len(data['performanceData'])} records")

    # Validate skillProgression structure
    if not isinstance(data['skillProgression'], list):
        print("❌ skillProgression should be a list")
        return False

    if data['skillProgression']:
        sample_skill = data['skillProgression'][0]
        if 'annotatorId' not in sample_skill or 'progressionData' not in sample_skill:
            print("❌ Missing skill progression fields")
            return False

    print(f"✅ Skill Progression: {len(data['skillProgression'])} annotator progressions")

    # Validate certificationStatus structure
    if not isinstance(data['certificationStatus'], list):
        print("❌ certificationStatus should be a list")
        return False

    if data['certificationStatus']:
        sample_cert = data['certificationStatus'][0]
        cert_keys = ['annotatorId', 'level', 'tasksCompleted', 'completionRate']
        if not all(key in sample_cert for key in cert_keys):
            print("❌ Missing certification status fields")
            return False

    print(f"✅ Certification Status: {len(data['certificationStatus'])} certification records")

    # Validate qualityTrends structure
    if not isinstance(data['qualityTrends'], list):
        print("❌ qualityTrends should be a list")
        return False

    print(f"✅ Quality Trends: {len(data['qualityTrends'])} trend records")

    # Validate topPerformers structure
    if not isinstance(data['topPerformers'], list):
        print("❌ topPerformers should be a list")
        return False

    print(f"✅ Top Performers: {len(data['topPerformers'])} performer records")

    # Validate trainingEffectiveness structure
    training_eff = data['trainingEffectiveness']
    if not isinstance(training_eff, dict):
        print("❌ trainingEffectiveness should be a dict")
        return False

    required_training_keys = ['totalCertified', 'certificationLevels', 'skillDistribution']
    if not all(key in training_eff for key in required_training_keys):
        print("❌ Missing training effectiveness fields")
        return False

    print(f"✅ Training Effectiveness: {training_eff['totalCertified']} certified annotators")

    # Summary statistics
    print("\n📊 Data Summary:")
    print(f"   Total Annotators: {metrics['totalAnnotators']}")
    print(f"   Total Tasks: {metrics['totalTasks']:,}")
    print(f"   Average Tasks per Annotator: {metrics['averageTasksPerAnnotator']:.1f}")
    print(f"   Performance Records: {len(data['performanceData'])}")
    print(f"   Skill Progression Records: {len(data['skillProgression'])}")
    print(f"   Certification Records: {len(data['certificationStatus'])}")
    print(f"   Quality Trend Records: {len(data['qualityTrends'])}")
    print(f"   Top Performer Records: {len(data['topPerformers'])}")
    print(f"   Certified Annotators: {training_eff['totalCertified']}")

    # Check for data consistency
    total_annotators = metrics['totalAnnotators']
    cert_records = len(data['certificationStatus'])

    if total_annotators != cert_records:
        print(f"⚠️  Warning: Annotator count mismatch (metrics: {total_annotators}, cert records: {cert_records})")
    else:
        print(f"✅ Data consistency: Annotator counts match")

    print("\n🎉 Dashboard data validation completed successfully!")
    return True

if __name__ == "__main__":
    print("Validating Isaac Emerald Annotator Dashboard Data...")
    print("=" * 60)
    validate_dashboard_data()
#!/usr/bin/env python3
"""
Analysis script for Isaac RUBY LLM Delivery project
"""

import pandas as pd
import os
import glob
from datetime import datetime
import json

def analyze_excel_file(file_path):
    """Analyze an Excel file and return its structure and data insights"""
    try:
        # Get file info
        file_info = {
            'file_path': file_path,
            'file_name': os.path.basename(file_path),
            'size_mb': round(os.path.getsize(file_path) / (1024*1024), 2),
            'modified': datetime.fromtimestamp(os.path.getmtime(file_path)).strftime('%Y-%m-%d %H:%M:%S'),
            'sheets': [],
            'total_rows': 0,
            'data_summary': {}
        }

        # Read Excel file and analyze sheets
        xl_file = pd.ExcelFile(file_path)
        file_info['sheet_names'] = xl_file.sheet_names

        for sheet_name in xl_file.sheet_names:
            try:
                df = pd.read_excel(file_path, sheet_name=sheet_name)
                sheet_info = {
                    'name': sheet_name,
                    'rows': len(df),
                    'columns': len(df.columns),
                    'column_names': list(df.columns),
                    'non_empty_rows': len(df.dropna(how='all')),
                    'data_types': df.dtypes.to_dict()
                }

                # Sample data for small sheets
                if len(df) <= 10 and len(df.columns) <= 20:
                    sheet_info['sample_data'] = df.head(5).to_dict()

                file_info['sheets'].append(sheet_info)
                file_info['total_rows'] += len(df)

                # Look for key patterns
                if any('score' in col.lower() for col in df.columns):
                    file_info['has_scoring_data'] = True
                if any('date' in col.lower() or 'time' in col.lower() for col in df.columns):
                    file_info['has_temporal_data'] = True
                if any('worker' in col.lower() or 'annotator' in col.lower() for col in df.columns):
                    file_info['has_worker_data'] = True
                if any('quality' in col.lower() or 'qc' in col.lower() for col in df.columns):
                    file_info['has_quality_data'] = True

            except Exception as e:
                sheet_info = {'name': sheet_name, 'error': str(e)}
                file_info['sheets'].append(sheet_info)

        return file_info

    except Exception as e:
        return {
            'file_path': file_path,
            'file_name': os.path.basename(file_path),
            'error': str(e)
        }

def main():
    ruby_base_path = "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_RUBY_LLM_Delivery"

    print("=== ISAAC RUBY LLM DELIVERY PROJECT ANALYSIS ===\n")

    # Find all Excel files
    excel_files = []
    for root, dirs, files in os.walk(ruby_base_path):
        for file in files:
            if file.endswith(('.xlsx', '.xls')):
                excel_files.append(os.path.join(root, file))

    print(f"Found {len(excel_files)} Excel files")
    print("\n=== FILE INVENTORY ===")

    analysis_results = []

    for file_path in sorted(excel_files):
        relative_path = file_path.replace(ruby_base_path, "")
        print(f"\nAnalyzing: {relative_path}")

        file_analysis = analyze_excel_file(file_path)
        analysis_results.append(file_analysis)

        if 'error' in file_analysis:
            print(f"  ERROR: {file_analysis['error']}")
            continue

        print(f"  Size: {file_analysis['size_mb']} MB")
        print(f"  Modified: {file_analysis['modified']}")
        print(f"  Sheets: {len(file_analysis['sheets'])}")
        print(f"  Total rows: {file_analysis['total_rows']}")

        # Print sheet details
        for sheet in file_analysis['sheets']:
            if 'error' in sheet:
                print(f"    Sheet '{sheet['name']}': ERROR - {sheet['error']}")
            else:
                print(f"    Sheet '{sheet['name']}': {sheet['rows']} rows, {sheet['columns']} cols")
                if sheet['rows'] > 0:
                    print(f"      Columns: {sheet['column_names'][:5]}{'...' if len(sheet['column_names']) > 5 else ''}")

    # Summary analysis
    print("\n\n=== PROJECT CHARACTERISTICS SUMMARY ===")

    scoring_files = [f for f in analysis_results if f.get('has_scoring_data')]
    temporal_files = [f for f in analysis_results if f.get('has_temporal_data')]
    worker_files = [f for f in analysis_results if f.get('has_worker_data')]
    quality_files = [f for f in analysis_results if f.get('has_quality_data')]

    print(f"Files with scoring data: {len(scoring_files)}")
    print(f"Files with temporal data: {len(temporal_files)}")
    print(f"Files with worker data: {len(worker_files)}")
    print(f"Files with quality data: {len(quality_files)}")

    # Key files analysis
    print("\n=== KEY FILES DETAILED ANALYSIS ===")

    key_files = [
        "Ruby Tracker.xlsx",
        "Ruby Practice & Certification Status.xlsx",
        "Ruby Forecasts.xlsx",
        "Analyst - Task Level Scores _data.xlsx",
        "RLHF Escalation Queries.xlsx"
    ]

    for key_file in key_files:
        matching_files = [f for f in analysis_results if key_file in f.get('file_name', '')]
        if matching_files:
            file_data = matching_files[0]
            print(f"\n--- {key_file} ---")
            if 'error' not in file_data:
                for sheet in file_data['sheets']:
                    if 'error' not in sheet:
                        print(f"Sheet: {sheet['name']}")
                        print(f"  Dimensions: {sheet['rows']} rows × {sheet['columns']} columns")
                        print(f"  Columns: {sheet['column_names']}")
                        if 'sample_data' in sheet:
                            print(f"  Sample data available")

if __name__ == "__main__":
    main()
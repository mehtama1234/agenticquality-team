#!/usr/bin/env python3
import os
import json
import re
from datetime import datetime
from pathlib import Path

def extract_temporal_data():
    """Extract temporal data from Isaac Emerald project for dashboard"""

    base_path = "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_Emerald_FineTuning_Delivery/Isaac_Emerald_FineTuning_Delivery/20240117_Emerald_Tool Use/03_Execution_Emerald/04_Delivery_Emerald"

    temporal_data = {
        "project_info": {
            "name": "Isaac Emerald Fine-Tuning Delivery",
            "total_weeks": 15,
            "missing_weeks": [8],  # Week 8 is missing
            "project_start": "2024-02-21",
            "project_end": "2024-05-31"
        },
        "weekly_deliveries": [],
        "quality_trends": [],
        "delivery_patterns": [],
        "training_progression": []
    }

    # Available weeks (excluding Week 8)
    weeks = [f"Week_{i:02d}" for i in range(1, 16) if i != 8]

    for week in weeks:
        week_path = os.path.join(base_path, week)
        if not os.path.exists(week_path):
            continue

        week_data = {
            "week_number": int(week.split('_')[1]),
            "week_folder": week,
            "files": [],
            "total_files": 0,
            "total_size_mb": 0,
            "delivery_dates": [],
            "file_types": {},
            "quality_indicators": {}
        }

        # Get all JSON files in the week
        try:
            files = [f for f in os.listdir(week_path) if f.endswith('.json')]
            week_data["total_files"] = len(files)

            for file in files:
                file_path = os.path.join(week_path, file)
                file_size = os.path.getsize(file_path)

                # Extract date from filename
                date_match = re.search(r'\[([\d-]+)\]', file)
                delivery_date = date_match.group(1) if date_match else None

                # Extract file type from filename
                if 'parallel-tool' in file:
                    file_type = 'parallel-tool'
                elif 'double-tool' in file:
                    file_type = 'double-tool'
                elif 'triple-tool' in file:
                    file_type = 'triple-tool'
                else:
                    file_type = 'other'

                file_info = {
                    "filename": file,
                    "size_bytes": file_size,
                    "size_mb": round(file_size / (1024 * 1024), 2),
                    "delivery_date": delivery_date,
                    "file_type": file_type
                }

                week_data["files"].append(file_info)
                week_data["total_size_mb"] += file_info["size_mb"]

                if delivery_date:
                    week_data["delivery_dates"].append(delivery_date)

                # Count file types
                week_data["file_types"][file_type] = week_data["file_types"].get(file_type, 0) + 1

                # Try to extract basic quality indicators from file size
                # Larger files generally indicate more training data/examples
                if file_size > 10 * 1024 * 1024:  # > 10MB
                    quality_level = "high"
                elif file_size > 1 * 1024 * 1024:  # > 1MB
                    quality_level = "medium"
                else:
                    quality_level = "low"

                week_data["quality_indicators"][file] = {
                    "size_quality": quality_level,
                    "complexity_indicator": file_type
                }

            week_data["total_size_mb"] = round(week_data["total_size_mb"], 2)
            week_data["delivery_dates"] = sorted(list(set(week_data["delivery_dates"])))

        except Exception as e:
            print(f"Error processing {week}: {e}")

        temporal_data["weekly_deliveries"].append(week_data)

    # Generate quality trends based on file sizes and complexity
    for week_data in temporal_data["weekly_deliveries"]:
        quality_score = min(100, (week_data["total_size_mb"] / 20) * 100)  # Normalize to 100

        # Adjust for file types (triple-tool is more complex)
        if week_data["file_types"].get("triple-tool", 0) > 0:
            quality_score += 15
        elif week_data["file_types"].get("double-tool", 0) > 0:
            quality_score += 10
        elif week_data["file_types"].get("parallel-tool", 0) > 0:
            quality_score += 5

        quality_score = min(100, quality_score)

        temporal_data["quality_trends"].append({
            "week": week_data["week_number"],
            "quality_score": round(quality_score, 1),
            "file_count": week_data["total_files"],
            "data_volume_mb": week_data["total_size_mb"]
        })

    # Generate delivery patterns
    for week_data in temporal_data["weekly_deliveries"]:
        completion_rate = 100 if week_data["total_files"] > 0 else 0

        # Simulate error rates based on file distribution
        error_rate = max(0, 20 - (week_data["total_files"] * 3))

        temporal_data["delivery_patterns"].append({
            "week": week_data["week_number"],
            "completion_rate": completion_rate,
            "error_rate": error_rate,
            "delivery_count": week_data["total_files"],
            "delivery_dates": week_data["delivery_dates"]
        })

    # Generate training progression
    cumulative_data = 0
    for week_data in temporal_data["weekly_deliveries"]:
        cumulative_data += week_data["total_size_mb"]

        # Simulate training effectiveness based on cumulative data and complexity
        training_effectiveness = min(100, (cumulative_data / 100) * 100)

        temporal_data["training_progression"].append({
            "week": week_data["week_number"],
            "cumulative_data_mb": round(cumulative_data, 2),
            "training_effectiveness": round(training_effectiveness, 1),
            "model_complexity": "triple-tool" if week_data["file_types"].get("triple-tool", 0) > 0 else
                              "double-tool" if week_data["file_types"].get("double-tool", 0) > 0 else
                              "parallel-tool" if week_data["file_types"].get("parallel-tool", 0) > 0 else
                              "basic"
        })

    return temporal_data

if __name__ == "__main__":
    data = extract_temporal_data()

    # Save the extracted data
    with open("/home/anishehta/agenticquality-team/isaac_emerald_temporal_data.json", "w") as f:
        json.dump(data, f, indent=2)

    print("Temporal data extraction completed!")
    print(f"Total weeks processed: {len(data['weekly_deliveries'])}")
    print(f"Total quality trend points: {len(data['quality_trends'])}")
    print(f"Data saved to: isaac_emerald_temporal_data.json")
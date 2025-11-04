# 📊 **Populating Database with Actual Worker Profiles**

## ✅ **YES! Multiple Methods Available**

I've built **comprehensive data population capabilities** that support importing actual worker profiles from various real-world sources.

## 🔄 **Population Methods**

### **1. CSV Import (Most Common)**
Perfect for existing worker databases, HR exports, or crowd platform data:

```python
from backend_moe.storage.database_population import DatabasePopulator

db = CrowdWorkerDatabase("production_workers.db")
populator = DatabasePopulator(db)

# Import from CSV with custom mapping
stats = populator.populate_from_csv(
    csv_file="actual_workers.csv",
    mapping_config={
        "worker_id": "worker_id",
        "full_name": "display_name",
        "email_address": "email",
        "skill_list": "technical_skills",
        "hourly_rate": "min_hourly_rate",
        "rating": "overall_rating",
        "location": "location",
        "education": "education_level"
    },
    validation_rules={
        "overall_rating": {"min_value": 1.0, "max_value": 5.0},
        "email": {"pattern": r'^[^@]+@[^@]+\.[^@]+$'},
        "display_name": {"required": True, "min_length": 2}
    }
)
```

### **2. JSON Import**
For API responses or structured data files:

```python
# Import from JSON (API responses, structured data)
stats = populator.populate_from_json(
    json_file="worker_profiles.json",
    root_key="workers",  # If data is nested under a key
    field_mapping={
        "worker_id": "worker_id",
        "name": "display_name",
        "skills": "technical_skills",
        "domains": "domain_expertise"
    }
)
```

### **3. API Integration**
Direct integration with crowd platforms or HR systems:

```python
# Import from external API
api_config = {
    "base_url": "https://your-platform.com/api",
    "api_key": "your_api_key",
    "headers": {"Authorization": "Bearer your_token"},
    "params": {"status": "active", "verified": True}
}

stats = await populator.populate_from_api(api_config, batch_size=100)
```

### **4. Manual Entry via API**
For individual worker registration:

```python
# Use the REST API endpoints
POST /api/workers/
{
    "display_name": "Sarah Johnson",
    "email": "sarah.johnson@example.com",
    "technical_skills": ["medical_research", "data_analysis", "clinical_review"],
    "domain_expertise": {"medical": "expert", "research": "advanced"},
    "overall_rating": 4.7,
    "min_hourly_rate": 45.0,
    "education_level": "doctorate",
    "certifications": ["MD", "Board_Certified", "HIPAA_Certified"]
}
```

## 📁 **Real-World CSV Format Examples**

### **Example 1: Crowd Platform Export**
```csv
worker_id,name,email,rating,tasks_completed,skills,hourly_rate,location,education
cw_12345,Sarah Johnson,sarah@email.com,4.7,156,"medical_research,data_analysis,clinical_review",45,Boston MA USA,doctorate
cw_67890,Michael Chen,michael@email.com,4.3,203,"data_analysis,statistics,python",35,San Francisco CA USA,masters
cw_11111,Ana Rodriguez,ana@email.com,4.8,89,"translation,linguistics,spanish",30,Barcelona Spain,bachelors
```

### **Example 2: HR System Export**
```csv
employee_id,full_name,work_email,performance_rating,project_count,skill_areas,billing_rate,office_location,degree
EMP001,Dr. Sarah Johnson,sarah.johnson@company.com,4.7,45,Medical Research; Data Analysis; Clinical Review,85,Boston Office,PhD Medical Research
EMP002,Michael Chen,michael.chen@company.com,4.3,67,Data Science; Statistics; Machine Learning,65,SF Office,MS Computer Science
```

### **Example 3: Freelancer Platform Data**
```csv
freelancer_id,display_name,contact_email,client_rating,completed_jobs,expertise,hourly_rate,country,qualifications
FL_98765,Sarah J.,sarah.freelance@email.com,4.9,234,"Medical Writing,Research,Analysis",55,United States,PhD + MD
FL_54321,Mike C.,mike.data@email.com,4.4,156,"Python,Statistics,ML",40,United States,MS Data Science
```

## 🔧 **Column Mapping Configurations**

### **Flexible Mapping for Any Source**
```python
# Healthcare organization mapping
healthcare_mapping = {
    "employee_id": "worker_id",
    "full_name": "display_name",
    "work_email": "email",
    "credentials": "certifications",
    "specialization": "domain_expertise",
    "performance_score": "overall_rating",
    "billing_rate": "min_hourly_rate"
}

# Freelance platform mapping
freelance_mapping = {
    "freelancer_id": "worker_id",
    "display_name": "display_name",
    "contact_email": "email",
    "client_rating": "overall_rating",
    "expertise": "technical_skills",
    "hourly_rate": "min_hourly_rate",
    "completed_jobs": "tasks_completed"
}

# Academic institution mapping
academic_mapping = {
    "faculty_id": "worker_id",
    "professor_name": "display_name",
    "university_email": "email",
    "research_areas": "technical_skills",
    "department": "domain_expertise",
    "teaching_rating": "overall_rating"
}
```

## 🛠 **Data Validation & Cleaning**

### **Validation Rules**
```python
validation_rules = {
    # Required fields
    "display_name": {"required": True, "min_length": 2},
    "email": {"required": True, "pattern": r'^[^@]+@[^@]+\.[^@]+$'},

    # Numeric ranges
    "overall_rating": {"min_value": 1.0, "max_value": 5.0},
    "min_hourly_rate": {"min_value": 5.0, "max_value": 500.0},
    "tasks_completed": {"min_value": 0},

    # Text length limits
    "technical_skills": {"min_length": 1},

    # Enum values
    "education_level": {"allowed_values": ["high_school", "bachelors", "masters", "doctorate", "professional"]}
}
```

### **Automatic Data Cleaning**
```python
# The system automatically handles:
# - Skill list parsing: "python,data_analysis,ML" → ["python", "data_analysis", "ML"]
# - Location parsing: "San Francisco, CA, USA" → {"city": "San Francisco", "state": "CA", "country": "USA"}
# - Email validation and normalization
# - Rating normalization (1-5 scale, 1-10 scale, percentages)
# - Duplicate detection and handling
```

## 🚀 **Quick Population Scripts**

### **Script 1: Import from HR Export**
```python
#!/usr/bin/env python3
"""Import workers from HR system export"""

from backend_moe.storage.crowd_worker_database import CrowdWorkerDatabase
from backend_moe.storage.database_population import DatabasePopulator

def import_hr_data():
    db = CrowdWorkerDatabase("company_workers.db")
    populator = DatabasePopulator(db)

    # Create pools
    pools = populator.create_sample_pools()

    # Import HR data
    stats = populator.populate_from_csv(
        "hr_export.csv",
        mapping_config={
            "employee_id": "worker_id",
            "full_name": "display_name",
            "work_email": "email",
            "expertise_areas": "technical_skills",
            "performance_rating": "overall_rating",
            "billing_rate": "min_hourly_rate"
        }
    )

    # Assign to pools based on skills
    assignments = populator.assign_workers_to_pools()

    print(f"Imported {stats['successfully_imported']} workers")
    print(f"Pool assignments: {assignments}")

if __name__ == "__main__":
    import_hr_data()
```

### **Script 2: Import from Freelance Platform**
```python
#!/usr/bin/env python3
"""Import workers from freelance platform API"""

import asyncio
from backend_moe.storage.database_population import DatabasePopulator

async def import_freelance_data():
    db = CrowdWorkerDatabase("freelance_workers.db")
    populator = DatabasePopulator(db)

    # API configuration
    api_config = {
        "base_url": "https://freelance-platform.com/api/v1",
        "api_key": "your_api_key",
        "headers": {"Authorization": "Bearer your_token"},
        "params": {"status": "verified", "min_rating": 4.0}
    }

    # Import from API
    stats = await populator.populate_from_api(api_config)

    print(f"Imported {stats['successfully_imported']} freelancers")

if __name__ == "__main__":
    asyncio.run(import_freelance_data())
```

## 📊 **REST API Endpoints for Population**

### **Bulk Import via API**
```bash
# Start the API server
cd backend-moe && python -m api.worker_management_api

# Import CSV file
curl -X POST "http://localhost:8000/api/import" \
  -H "Content-Type: application/json" \
  -d '{
    "source_type": "csv",
    "file_path": "workers.csv",
    "mapping_config": {
      "worker_id": "worker_id",
      "name": "display_name",
      "email": "email"
    }
  }'

# Import JSON file
curl -X POST "http://localhost:8000/api/import" \
  -H "Content-Type: application/json" \
  -d '{
    "source_type": "json",
    "file_path": "workers.json",
    "root_key": "workers"
  }'

# Generate test data
curl -X POST "http://localhost:8000/api/populate/faker?num_workers=100"
```

### **Individual Worker Creation**
```bash
# Create single worker
curl -X POST "http://localhost:8000/api/workers/" \
  -H "Content-Type: application/json" \
  -d '{
    "display_name": "Dr. Sarah Johnson",
    "email": "sarah.johnson@hospital.org",
    "technical_skills": ["medical_research", "clinical_analysis", "patient_care"],
    "domain_expertise": {"medical": "expert", "cardiology": "advanced"},
    "overall_rating": 4.8,
    "min_hourly_rate": 75.0,
    "education_level": "doctorate"
  }'
```

## 🎯 **Integration with Real Systems**

### **1. Hospital/Healthcare Systems**
```python
# Import from hospital HR database
healthcare_config = {
    "source": "hr_database",
    "skills_from_department": True,  # Map department to skills
    "certifications_required": True,
    "validation_rules": {
        "medical_license": {"required": True},
        "board_certification": {"required": False}
    }
}
```

### **2. University/Academic Systems**
```python
# Import from faculty database
academic_config = {
    "source": "faculty_directory",
    "map_research_areas_to_skills": True,
    "include_publications": True,
    "expertise_from_grants": True
}
```

### **3. Corporate/Enterprise Systems**
```python
# Import from employee database
corporate_config = {
    "source": "employee_database",
    "skills_from_projects": True,
    "performance_history": True,
    "team_assignments": True
}
```

## ✅ **Ready to Import Your Data**

**You can populate the database with actual worker profiles using:**

🔹 **CSV files** from HR systems, crowd platforms, or employee databases
🔹 **JSON data** from API responses or structured exports
🔹 **Direct API integration** with existing systems
🔹 **Manual entry** via REST API for individual workers
🔹 **Hybrid approach** combining real data with synthetic data for testing

**The system handles data validation, duplicate detection, and automatic field mapping to ensure clean, consistent worker profiles in your database!** 📊

Just provide your data source and I can help you configure the import process for your specific format and requirements.
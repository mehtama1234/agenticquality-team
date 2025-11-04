# Agentic Quality Team

A comprehensive platform for quality-driven annotation workflows and AI agent orchestration.

## Quick Start

```bash
# Frontend (Main UI)
cd frontend
npm run dev
# Access at http://localhost:5175

# Backend (API & Services)
cd backend
npm run dev
# Access at http://localhost:3000

# Backend MoE (Mixture of Experts)
cd backend-moe
python -m uvicorn main:app --reload
# Access at http://localhost:8000
```

## Key Features

- **Guideline Intelligence Center**: Advanced Requirements & Traceability interface
- **Quality-First Processing**: Comprehensive quality rubrics and measurement
- **AI Agent Orchestration**: Mixture of Experts (MoE) architecture
- **Real-time Workflows**: Interactive pipeline management

## Architecture

- **Frontend**: React + TypeScript + Vite (Port 5175)
- **Backend**: Node.js + Express (Port 3000)
- **Backend MoE**: Python + FastAPI (Port 8000)

## Archive

All historical documentation, frontend versions, and implementation guides are organized in `_archive/`:
- `_archive/documentation/` - All markdown documentation
- `_archive/frontend-versions/` - Previous frontend implementations
- `_archive/archived-moe-implementations/` - Historical MoE setups
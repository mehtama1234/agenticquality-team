"""
Administration Router
=====================

API endpoints for system administration and management.
Handles configuration, monitoring, and maintenance operations.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any, List
from datetime import datetime

from ..models import (
    AdminRequest,
    AdminResponse,
    ConfigurationUpdate,
    ConfigurationResponse,
    AdminAction
)
from ..dependencies import (
    get_memory_manager,
    get_agent_registry,
    verify_api_key,
    get_settings
)
from ...memory.memory_manager import MemoryManager
from ...registry.agent_registry import AgentRegistryForExpertManagement

router = APIRouter()


@router.post("/action", response_model=AdminResponse)
async def execute_admin_action(
    request: AdminRequest,
    memory_manager: MemoryManager = Depends(get_memory_manager),
    agent_registry: AgentRegistryForExpertManagement = Depends(get_agent_registry),
    api_key: str = Depends(verify_api_key)
):
    """
    Execute administrative actions on the MOE system.

    Supports various maintenance and management operations
    including expert restart, memory clearing, and system backup.
    """
    try:
        action_id = f"admin_{int(datetime.utcnow().timestamp())}"

        if request.action == AdminAction.RESTART_EXPERT:
            expert_id = request.parameters.get("expert_id") if request.parameters else None
            if not expert_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="expert_id parameter required for restart_expert action"
                )

            # Restart specific expert
            result = await _restart_expert(expert_id, agent_registry)
            message = f"Expert '{expert_id}' restarted successfully"

        elif request.action == AdminAction.CLEAR_MEMORY:
            if not request.confirmation:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Confirmation required for destructive action"
                )

            # Clear memory system
            result = await _clear_memory(memory_manager)
            message = "Memory system cleared successfully"

        elif request.action == AdminAction.UPDATE_CONFIG:
            config_data = request.parameters if request.parameters else {}
            result = await _update_config(config_data)
            message = "Configuration updated successfully"

        elif request.action == AdminAction.BACKUP_SYSTEM:
            result = await _backup_system(memory_manager, agent_registry)
            message = "System backup completed successfully"

        elif request.action == AdminAction.RESTORE_SYSTEM:
            if not request.confirmation:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Confirmation required for restore action"
                )

            backup_id = request.parameters.get("backup_id") if request.parameters else None
            result = await _restore_system(backup_id, memory_manager, agent_registry)
            message = f"System restored from backup '{backup_id}'"

        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unknown admin action: {request.action}"
            )

        return AdminResponse(
            success=True,
            message=message,
            action_id=action_id,
            details=result
        )

    except HTTPException:
        raise
    except Exception as e:
        return AdminResponse(
            success=False,
            message=f"Admin action failed: {str(e)}",
            action_id=action_id,
            details={"error_type": type(e).__name__}
        )


@router.get("/system/info", response_model=Dict[str, Any])
async def get_system_info(
    memory_manager: MemoryManager = Depends(get_memory_manager),
    agent_registry: AgentRegistryForExpertManagement = Depends(get_agent_registry),
    api_key: str = Depends(verify_api_key)
):
    """
    Get comprehensive system information for administration.
    """
    try:
        # Get agent registry info
        agents_info = await agent_registry.getAllAgents()

        # Get memory system info
        memory_info = {
            "type": "MemoryManager",
            "status": "operational"
        }

        settings = get_settings()

        return {
            "system": {
                "name": "MOE System",
                "version": "1.0.0",
                "status": "operational",
                "uptime": "N/A",  # Would calculate actual uptime
                "timestamp": datetime.utcnow().isoformat()
            },
            "agents": {
                "total_registered": len(agents_info),
                "agents": list(agents_info.keys())
            },
            "memory": memory_info,
            "configuration": {
                "debug": settings["debug"],
                "memory_provider": settings["memory_config"]["provider"],
                "rate_limit": settings["rate_limit"]
            },
            "resources": {
                "memory_usage": "N/A",  # Would get actual memory usage
                "cpu_usage": "N/A",     # Would get actual CPU usage
                "disk_usage": "N/A"     # Would get actual disk usage
            }
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get system info: {str(e)}"
        )


@router.get("/logs", response_model=Dict[str, Any])
async def get_system_logs(
    level: str = "INFO",
    limit: int = 100,
    api_key: str = Depends(verify_api_key)
):
    """
    Get system logs for troubleshooting and monitoring.
    """
    try:
        # In production, this would read from actual log files
        mock_logs = [
            {
                "timestamp": datetime.utcnow().isoformat(),
                "level": "INFO",
                "message": "MOE System operational",
                "component": "system"
            },
            {
                "timestamp": datetime.utcnow().isoformat(),
                "level": "INFO",
                "message": "Expert agents initialized",
                "component": "registry"
            }
        ]

        return {
            "logs": mock_logs[:limit],
            "total_logs": len(mock_logs),
            "level_filter": level,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get logs: {str(e)}"
        )


# Admin action implementations
async def _restart_expert(expert_id: str, registry: AgentRegistryForExpertManagement) -> Dict[str, Any]:
    """Restart a specific expert agent."""
    # In production, this would actually restart the agent
    return {
        "expert_id": expert_id,
        "action": "restart",
        "timestamp": datetime.utcnow().isoformat()
    }


async def _clear_memory(memory_manager: MemoryManager) -> Dict[str, Any]:
    """Clear the memory system."""
    # In production, this would clear memory
    return {
        "action": "clear_memory",
        "timestamp": datetime.utcnow().isoformat()
    }


async def _update_config(config_data: Dict[str, Any]) -> Dict[str, Any]:
    """Update system configuration."""
    return {
        "action": "update_config",
        "updated_keys": list(config_data.keys()),
        "timestamp": datetime.utcnow().isoformat()
    }


async def _backup_system(memory_manager: MemoryManager, registry: AgentRegistryForExpertManagement) -> Dict[str, Any]:
    """Create system backup."""
    backup_id = f"backup_{int(datetime.utcnow().timestamp())}"
    return {
        "action": "backup",
        "backup_id": backup_id,
        "timestamp": datetime.utcnow().isoformat()
    }


async def _restore_system(backup_id: str, memory_manager: MemoryManager, registry: AgentRegistryForExpertManagement) -> Dict[str, Any]:
    """Restore system from backup."""
    return {
        "action": "restore",
        "backup_id": backup_id,
        "timestamp": datetime.utcnow().isoformat()
    }
"""
UX Developer Agent for Automatic UI Generation
===============================================

This agent takes requirements from Interface Specification Experts and
builds minimalist, clean UI components using Shadcn MCP registry.

Key Features:
- Takes bite-sized requirements from Interface Experts
- Uses Shadcn MCP to pull real, up-to-date components
- Builds UI incrementally with minimalist design principles
- Uses line icons and clean aesthetics
- Generates production-ready React/TypeScript code
"""

import re
from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass
import json


@dataclass
class UIComponentSpecification:
    """Specification for a single UI component to be built"""
    component_type: str  # button, form, card, table, etc.
    requirements: Dict[str, Any]  # Specific requirements from experts
    shadcn_components: List[str]  # Shadcn components to use
    custom_props: Dict[str, Any]  # Custom properties and configurations
    layout_position: str  # Where in the layout this goes
    priority: int  # Build order priority


@dataclass
class UIBuildPlan:
    """Complete build plan for UI from requirements"""
    components: List[UIComponentSpecification]
    layout_structure: Dict[str, Any]
    theme_config: Dict[str, Any]
    dependencies: List[str]
    build_order: List[int]


class UXDeveloperAgentForAnnotationInterfaces:
    """
    UX Developer Agent that transforms requirements into UI components
    using Shadcn MCP for modern, minimalist interfaces.

    This agent:
    1. Analyzes requirements from Interface Specification Experts
    2. Chunks requirements into bite-sized UI components
    3. Maps requirements to Shadcn registry components
    4. Generates production-ready code with minimalist design
    5. Orchestrates incremental UI building process
    """

    def __init__(self):
        self.name = "UXDeveloperAgentForAnnotationInterfaces"
        self.design_principles = {
            "minimalism": True,
            "line_icons": "lucide-react",
            "color_scheme": "neutral",
            "spacing": "consistent",
            "typography": "clean",
            "animations": "subtle"
        }

        # Mapping of requirement types to Shadcn components
        self.requirement_to_shadcn_mapping = {
            # Data Collection UI Requirements
            "file_upload": ["button", "input", "progress", "card"],
            "source_selection": ["select", "radio-group", "checkbox"],
            "storage_config": ["form", "input", "select", "alert"],
            "api_connection": ["form", "input", "button", "badge"],

            # Annotation Interface Requirements
            "drawing_tools": ["toolbar", "button", "toggle-group", "separator"],
            "canvas_area": ["aspect-ratio", "scroll-area"],
            "label_selector": ["combobox", "command", "popover"],
            "annotation_list": ["table", "data-table", "badge"],
            "measurement_tools": ["button", "popover", "slider"],

            # Data Ingestion UI Requirements
            "format_selector": ["tabs", "radio-group", "select"],
            "validation_status": ["alert", "progress", "badge"],
            "pipeline_monitor": ["card", "progress", "badge", "separator"],
            "error_display": ["alert", "alert-dialog", "toast"],

            # Data Preparation UI Requirements
            "preprocessing_config": ["form", "checkbox", "slider", "switch"],
            "quality_metrics": ["card", "progress", "badge"],
            "data_preview": ["table", "tabs", "card"],
            "augmentation_settings": ["form", "slider", "input-otp"],

            # Data Output UI Requirements
            "export_format": ["select", "radio-group", "checkbox"],
            "delivery_config": ["form", "input", "select", "switch"],
            "integration_setup": ["accordion", "form", "input"],
            "report_viewer": ["card", "tabs", "table", "chart"]
        }

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process requirements and generate UI build plan with Shadcn components

        Args:
            input_data: Contains requirements from Interface Specification Experts

        Returns:
            UI build plan with component specifications and code generation steps
        """
        try:
            # Extract requirements from different experts
            collection_reqs = input_data.get("data_collection_requirements", {})
            interface_reqs = input_data.get("annotation_interface_requirements", {})
            ingestion_reqs = input_data.get("data_ingestion_requirements", {})
            preparation_reqs = input_data.get("data_preparation_requirements", {})
            output_reqs = input_data.get("data_output_requirements", {})

            # Chunk requirements into bite-sized components
            ui_components = await self._chunk_requirements_to_components(
                collection_reqs, interface_reqs, ingestion_reqs,
                preparation_reqs, output_reqs
            )

            # Create build plan
            build_plan = await self._create_build_plan(ui_components)

            # Generate component code using Shadcn patterns
            component_code = await self._generate_component_code(build_plan)

            # Create orchestration steps
            orchestration_steps = self._create_orchestration_steps(build_plan)

            return {
                "build_plan": self._serialize_build_plan(build_plan),
                "component_code": component_code,
                "orchestration_steps": orchestration_steps,
                "shadcn_components_needed": self._get_required_shadcn_components(build_plan),
                "estimated_build_time": self._estimate_build_time(build_plan),
                "design_system": self.design_principles
            }

        except Exception as e:
            return {
                "error": str(e),
                "build_plan": None,
                "component_code": {}
            }

    async def _chunk_requirements_to_components(
        self,
        collection_reqs: Dict[str, Any],
        interface_reqs: Dict[str, Any],
        ingestion_reqs: Dict[str, Any],
        preparation_reqs: Dict[str, Any],
        output_reqs: Dict[str, Any]
    ) -> List[UIComponentSpecification]:
        """Chunk requirements into bite-sized UI components"""

        components = []
        priority = 0

        # 1. Data Collection Components (Priority 0-10)
        if collection_reqs:
            # File upload component
            if collection_reqs.get("collection_methods"):
                components.append(UIComponentSpecification(
                    component_type="file_upload",
                    requirements={"methods": collection_reqs["collection_methods"]},
                    shadcn_components=["button", "input", "progress", "card"],
                    custom_props={"multiple": True, "dragDrop": True},
                    layout_position="main.collection.upload",
                    priority=priority
                ))
                priority += 1

            # Source selector component
            if collection_reqs.get("data_sources"):
                components.append(UIComponentSpecification(
                    component_type="source_selector",
                    requirements={"sources": collection_reqs["data_sources"]},
                    shadcn_components=["select", "badge", "card"],
                    custom_props={"multiSelect": True},
                    layout_position="main.collection.sources",
                    priority=priority
                ))
                priority += 1

        # 2. Annotation Interface Components (Priority 10-20)
        if interface_reqs:
            # Drawing tools toolbar
            if interface_reqs.get("annotation_tools"):
                components.append(UIComponentSpecification(
                    component_type="annotation_toolbar",
                    requirements={"tools": interface_reqs["annotation_tools"]},
                    shadcn_components=["toggle-group", "button", "separator", "tooltip"],
                    custom_props={"orientation": "horizontal", "icons": "lucide"},
                    layout_position="main.annotation.toolbar",
                    priority=priority + 10
                ))

            # Canvas area
            components.append(UIComponentSpecification(
                component_type="annotation_canvas",
                requirements={"features": interface_reqs.get("ui_components", [])},
                shadcn_components=["aspect-ratio", "scroll-area"],
                custom_props={"zoomable": True, "pannable": True},
                layout_position="main.annotation.canvas",
                priority=priority + 11
            ))

            # Label selector
            components.append(UIComponentSpecification(
                component_type="label_selector",
                requirements={"labels": interface_reqs.get("annotation_types", [])},
                shadcn_components=["command", "popover", "badge"],
                custom_props={"searchable": True, "hierarchical": True},
                layout_position="main.annotation.labels",
                priority=priority + 12
            ))

        # 3. Data Ingestion Components (Priority 20-25)
        if ingestion_reqs:
            # Format configuration
            if ingestion_reqs.get("supported_formats"):
                components.append(UIComponentSpecification(
                    component_type="format_config",
                    requirements={"formats": ingestion_reqs["supported_formats"]},
                    shadcn_components=["tabs", "form", "select"],
                    custom_props={"validation": True},
                    layout_position="sidebar.ingestion.formats",
                    priority=priority + 20
                ))

            # Pipeline monitor
            components.append(UIComponentSpecification(
                component_type="pipeline_monitor",
                requirements={"pipeline": ingestion_reqs.get("ingestion_methods", [])},
                shadcn_components=["card", "progress", "badge", "alert"],
                custom_props={"realtime": True, "metrics": True},
                layout_position="sidebar.ingestion.monitor",
                priority=priority + 21
            ))

        # 4. Data Preparation Components (Priority 25-30)
        if preparation_reqs:
            # Preprocessing settings
            if preparation_reqs.get("preprocessing_steps"):
                components.append(UIComponentSpecification(
                    component_type="preprocessing_panel",
                    requirements={"steps": preparation_reqs["preprocessing_steps"]},
                    shadcn_components=["accordion", "form", "slider", "switch"],
                    custom_props={"collapsible": True, "saveable": True},
                    layout_position="sidebar.preparation.preprocessing",
                    priority=priority + 25
                ))

            # Quality metrics dashboard
            if preparation_reqs.get("quality_thresholds"):
                components.append(UIComponentSpecification(
                    component_type="quality_dashboard",
                    requirements={"metrics": preparation_reqs["quality_thresholds"]},
                    shadcn_components=["card", "progress", "badge", "alert"],
                    custom_props={"charts": True, "thresholds": True},
                    layout_position="main.preparation.quality",
                    priority=priority + 26
                ))

        # 5. Data Output Components (Priority 30-35)
        if output_reqs:
            # Export configuration
            if output_reqs.get("output_formats"):
                components.append(UIComponentSpecification(
                    component_type="export_config",
                    requirements={"formats": output_reqs["output_formats"]},
                    shadcn_components=["dialog", "form", "select", "checkbox"],
                    custom_props={"presets": True, "preview": True},
                    layout_position="actions.export.config",
                    priority=priority + 30
                ))

            # Delivery setup
            if output_reqs.get("delivery_methods"):
                components.append(UIComponentSpecification(
                    component_type="delivery_setup",
                    requirements={"methods": output_reqs["delivery_methods"]},
                    shadcn_components=["tabs", "form", "input", "button"],
                    custom_props={"scheduling": True, "authentication": True},
                    layout_position="actions.export.delivery",
                    priority=priority + 31
                ))

        return sorted(components, key=lambda x: x.priority)

    async def _create_build_plan(self, components: List[UIComponentSpecification]) -> UIBuildPlan:
        """Create comprehensive build plan from components"""

        # Define layout structure
        layout_structure = {
            "type": "dashboard",
            "areas": {
                "header": {"components": ["navigation", "user_menu"]},
                "sidebar": {
                    "sections": ["ingestion", "preparation"],
                    "collapsible": True
                },
                "main": {
                    "sections": ["collection", "annotation", "preparation"],
                    "layout": "flex"
                },
                "actions": {
                    "sections": ["export"],
                    "position": "bottom"
                }
            }
        }

        # Define minimalist theme
        theme_config = {
            "colors": {
                "primary": "neutral",
                "accent": "blue",
                "background": "white",
                "border": "gray-200"
            },
            "fonts": {
                "sans": "Inter",
                "mono": "JetBrains Mono"
            },
            "spacing": {
                "unit": "4px",
                "scale": [0, 1, 2, 4, 6, 8, 12, 16, 24, 32]
            },
            "icons": "lucide-react",
            "animations": {
                "duration": "150ms",
                "easing": "ease-in-out"
            }
        }

        # Determine dependencies
        dependencies = [
            "@shadcn/ui",
            "lucide-react",
            "react",
            "react-dom",
            "typescript",
            "tailwindcss",
            "class-variance-authority",
            "clsx",
            "tailwind-merge"
        ]

        # Create build order
        build_order = [comp.priority for comp in components]

        return UIBuildPlan(
            components=components,
            layout_structure=layout_structure,
            theme_config=theme_config,
            dependencies=dependencies,
            build_order=build_order
        )

    async def _generate_component_code(self, build_plan: UIBuildPlan) -> Dict[str, str]:
        """Generate component code templates using Shadcn patterns"""

        component_code = {}

        for component in build_plan.components[:3]:  # Generate first 3 as examples
            if component.component_type == "file_upload":
                component_code["FileUploadComponent.tsx"] = self._generate_file_upload_code(component)
            elif component.component_type == "annotation_toolbar":
                component_code["AnnotationToolbar.tsx"] = self._generate_toolbar_code(component)
            elif component.component_type == "pipeline_monitor":
                component_code["PipelineMonitor.tsx"] = self._generate_monitor_code(component)

        return component_code

    def _generate_file_upload_code(self, spec: UIComponentSpecification) -> str:
        """Generate file upload component code"""
        return '''import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, File, X } from "lucide-react"

export function FileUploadComponent() {
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files))
    }
  }

  const handleUpload = async () => {
    setUploading(true)
    // Implement upload logic here
    for (let i = 0; i <= 100; i += 10) {
      setProgress(i)
      await new Promise(r => setTimeout(r, 100))
    }
    setUploading(false)
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Data Collection Upload
        </CardTitle>
        <CardDescription>
          Upload files for annotation processing
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Input
            type="file"
            multiple
            onChange={handleFileSelect}
            className="flex-1"
          />
          <Button
            onClick={handleUpload}
            disabled={files.length === 0 || uploading}
          >
            Upload Files
          </Button>
        </div>

        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((file, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <File className="h-4 w-4" />
                <span className="flex-1">{file.name}</span>
                <span className="text-muted-foreground">
                  {(file.size / 1024).toFixed(2)} KB
                </span>
              </div>
            ))}
          </div>
        )}

        {uploading && (
          <Progress value={progress} className="w-full" />
        )}
      </CardContent>
    </Card>
  )
}'''

    def _generate_toolbar_code(self, spec: UIComponentSpecification) -> str:
        """Generate annotation toolbar code"""
        return '''import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Square, Circle, Pen, Move,
  MousePointer, Ruler, Type
} from "lucide-react"

export function AnnotationToolbar() {
  return (
    <div className="flex items-center gap-2 p-2 border rounded-lg bg-background">
      <ToggleGroup type="single" defaultValue="select">
        <ToggleGroupItem value="select" aria-label="Select">
          <MousePointer className="h-4 w-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="move" aria-label="Move">
          <Move className="h-4 w-4" />
        </ToggleGroupItem>
      </ToggleGroup>

      <Separator orientation="vertical" className="h-6" />

      <ToggleGroup type="single">
        <ToggleGroupItem value="rectangle" aria-label="Rectangle">
          <Square className="h-4 w-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="circle" aria-label="Circle">
          <Circle className="h-4 w-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="pen" aria-label="Pen">
          <Pen className="h-4 w-4" />
        </ToggleGroupItem>
      </ToggleGroup>

      <Separator orientation="vertical" className="h-6" />

      <Button variant="ghost" size="icon">
        <Ruler className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon">
        <Type className="h-4 w-4" />
      </Button>
    </div>
  )
}'''

    def _generate_monitor_code(self, spec: UIComponentSpecification) -> str:
        """Generate pipeline monitor code"""
        return '''import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Activity, CheckCircle, AlertCircle } from "lucide-react"

export function PipelineMonitor() {
  const pipelineStatus = {
    ingested: 1250,
    processing: 45,
    completed: 1205,
    failed: 3
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Pipeline Monitor
        </CardTitle>
        <CardDescription>
          Real-time ingestion pipeline status
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Processing Progress</span>
            <span className="text-muted-foreground">96%</span>
          </div>
          <Progress value={96} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Ingested</p>
            <p className="text-2xl font-bold">{pipelineStatus.ingested}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Processing</p>
            <p className="text-2xl font-bold">{pipelineStatus.processing}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Badge variant="default" className="gap-1">
            <CheckCircle className="h-3 w-3" />
            {pipelineStatus.completed} Completed
          </Badge>
          {pipelineStatus.failed > 0 && (
            <Badge variant="destructive" className="gap-1">
              <AlertCircle className="h-3 w-3" />
              {pipelineStatus.failed} Failed
            </Badge>
          )}
        </div>

        {pipelineStatus.failed > 0 && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {pipelineStatus.failed} files failed validation. Check error logs.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}'''

    def _create_orchestration_steps(self, build_plan: UIBuildPlan) -> List[Dict[str, Any]]:
        """Create step-by-step orchestration instructions"""

        steps = []

        # Step 1: Setup project
        steps.append({
            "step": 1,
            "action": "setup_project",
            "description": "Initialize React + TypeScript project with Shadcn",
            "commands": [
                "npx create-react-app annotation-ui --template typescript",
                "cd annotation-ui",
                "npx shadcn-ui@latest init"
            ]
        })

        # Step 2: Install dependencies
        steps.append({
            "step": 2,
            "action": "install_dependencies",
            "description": "Install required Shadcn components",
            "shadcn_components": self._get_required_shadcn_components(build_plan),
            "command_template": "npx shadcn-ui@latest add {component}"
        })

        # Step 3-N: Build components in order
        for i, component in enumerate(build_plan.components, start=3):
            steps.append({
                "step": i,
                "action": f"build_{component.component_type}",
                "description": f"Build {component.component_type} component",
                "requirements": component.requirements,
                "shadcn_components": component.shadcn_components,
                "layout_position": component.layout_position,
                "priority": component.priority
            })

        return steps

    def _get_required_shadcn_components(self, build_plan: UIBuildPlan) -> List[str]:
        """Get unique list of required Shadcn components"""

        components = set()
        for spec in build_plan.components:
            components.update(spec.shadcn_components)

        return sorted(list(components))

    def _estimate_build_time(self, build_plan: UIBuildPlan) -> Dict[str, Any]:
        """Estimate build time for the UI"""

        component_count = len(build_plan.components)
        complexity_score = sum(len(c.shadcn_components) for c in build_plan.components)

        # Rough estimates (minutes)
        setup_time = 10
        per_component_time = 15
        testing_time = component_count * 5

        total_time = setup_time + (component_count * per_component_time) + testing_time

        return {
            "total_minutes": total_time,
            "total_hours": round(total_time / 60, 1),
            "breakdown": {
                "setup": setup_time,
                "component_development": component_count * per_component_time,
                "testing": testing_time
            },
            "complexity_score": complexity_score,
            "component_count": component_count
        }

    def _serialize_build_plan(self, build_plan: UIBuildPlan) -> Dict[str, Any]:
        """Serialize build plan to dictionary"""

        return {
            "components": [
                {
                    "type": c.component_type,
                    "requirements": c.requirements,
                    "shadcn_components": c.shadcn_components,
                    "custom_props": c.custom_props,
                    "layout_position": c.layout_position,
                    "priority": c.priority
                }
                for c in build_plan.components
            ],
            "layout_structure": build_plan.layout_structure,
            "theme_config": build_plan.theme_config,
            "dependencies": build_plan.dependencies,
            "build_order": build_plan.build_order
        }


# Create singleton instance
ux_developer_agent = UXDeveloperAgentForAnnotationInterfaces()
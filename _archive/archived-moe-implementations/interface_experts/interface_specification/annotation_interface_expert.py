"""
Annotation Interface Expert Agent
=================================

Analyzes guidelines to extract comprehensive annotation interface requirements including:
- UI/UX requirements and complexity
- Custom interface needs
- Annotation tools and widgets
- Collaboration features
- Accessibility requirements
- Mobile vs desktop requirements
"""

from typing import Dict, Any, List, Optional
from dataclasses import dataclass
import json
import re
from datetime import datetime


class AnnotationInterfaceRequirementsForProjects:
    """Structured annotation interface requirements extracted from guidelines"""

    def __init__(self):
        self.interface_type: str = "standard"  # standard, custom, hybrid
        self.ui_components: List[Dict[str, Any]] = []
        self.annotation_tools: List[str] = []
        self.layout_requirements: Dict[str, Any] = {}
        self.interaction_modes: List[str] = []
        self.collaboration_features: List[str] = []
        self.accessibility_requirements: List[str] = []
        self.platform_requirements: Dict[str, Any] = {}
        self.customization_needs: List[Dict[str, Any]] = []
        self.performance_requirements: Dict[str, Any] = {}
        self.workflow_integration: Dict[str, Any] = {}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "interface_type": self.interface_type,
            "ui_components": self.ui_components,
            "annotation_tools": self.annotation_tools,
            "layout_requirements": self.layout_requirements,
            "interaction_modes": self.interaction_modes,
            "collaboration_features": self.collaboration_features,
            "accessibility_requirements": self.accessibility_requirements,
            "platform_requirements": self.platform_requirements,
            "customization_needs": self.customization_needs,
            "performance_requirements": self.performance_requirements,
            "workflow_integration": self.workflow_integration
        }


class AnnotationInterfaceExpertForGuidelineAnalysis:
    """
    Expert agent that analyzes guidelines to extract comprehensive annotation interface requirements.

    Identifies UI/UX needs, custom interface requirements, annotation tools, and platform specifications
    for annotation projects.
    """

    def __init__(self):
        self.agent_id = "annotation_interface_expert"
        self.name = "Annotation Interface Expert for Projects"
        self.description = "Analyzes guidelines to extract interface requirements, UI/UX needs, and annotation tool specifications"
        self.version = "1.0.0"

        # Domain expertise patterns
        self.ui_component_patterns = [
            r"(?i)(button|dropdown|checkbox|radio|text\s*(?:field|box|area)|slider|toggle)",
            r"(?i)(panel|sidebar|toolbar|menu|dialog|modal|popup)",
            r"(?i)(list|table|grid|tree|form|tab)",
            r"(?i)(canvas|viewer|editor|player)",
            r"(?i)(?:display|show|present)\s+(?:in\s+)?([^.]+?)(?:panel|view|section)"
        ]

        self.annotation_tool_patterns = [
            r"(?i)(bounding\s*box|bbox|rectangle|rect)\s+(?:tool|annotation|drawing)",
            r"(?i)(polygon|polyline|segmentation|mask)\s+(?:tool|annotation)",
            r"(?i)(point|landmark|keypoint)\s+(?:annotation|marking|tool)",
            r"(?i)(text|label|tag|category)\s+(?:annotation|entry|input)",
            r"(?i)(highlight|select|mark|annotate)\s+([^.]+)",
            r"(?i)(drawing|sketching|painting)\s+(?:tool|capability)",
            r"(?i)(measurement|ruler|scale)\s+(?:tool|feature)",
            r"(?i)(classification|categorization|labeling)\s+(?:interface|tool)"
        ]

        self.interaction_patterns = [
            r"(?i)(click|tap|touch|press|drag|drop|swipe|scroll)",
            r"(?i)(keyboard|shortcut|hotkey|accelerator)",
            r"(?i)(mouse|cursor|pointer|hover)",
            r"(?i)(gesture|multi-touch|pinch|zoom)",
            r"(?i)(voice|speech|audio)\s+(?:command|control|input)"
        ]

        self.collaboration_patterns = [
            r"(?i)(multi(?:-)?user|collaborative|team|shared)\s+(?:annotation|editing|workspace)",
            r"(?i)(comment|feedback|note|discussion|chat)",
            r"(?i)(review|approve|reject|validate)\s+(?:process|workflow)",
            r"(?i)(assign|delegate|distribute)\s+(?:task|work|annotation)",
            r"(?i)(track|monitor|supervise)\s+(?:progress|annotator|team)",
            r"(?i)(conflict|disagreement)\s+(?:resolution|management)",
            r"(?i)(consensus|agreement|voting)\s+(?:mechanism|process)"
        ]

        self.accessibility_patterns = [
            r"(?i)(WCAG|accessibility|a11y|508\s+compliance)",
            r"(?i)(screen\s*reader|NVDA|JAWS|VoiceOver)",
            r"(?i)(color\s*blind|contrast|high\s+contrast)",
            r"(?i)(keyboard\s+(?:only|navigation|accessible))",
            r"(?i)(font\s+size|text\s+size|zoom|magnification)",
            r"(?i)(aria|alt\s+text|caption|subtitle)"
        ]

        self.platform_patterns = [
            r"(?i)(web|browser|chrome|firefox|safari|edge)",
            r"(?i)(desktop|laptop|PC|mac|windows|linux)",
            r"(?i)(mobile|tablet|iPad|android|iOS|phone)",
            r"(?i)(responsive|adaptive|fluid)\s+(?:design|layout|interface)",
            r"(?i)(offline|online|cloud|local)\s+(?:mode|capability|support)",
            r"(?i)(native|web-based|hybrid|PWA|progressive)"
        ]

    def get_capabilities(self) -> List[str]:
        """Get the capabilities of this expert agent"""
        return [
            "ui_component_identification",
            "annotation_tool_detection",
            "interaction_mode_analysis",
            "collaboration_feature_extraction",
            "accessibility_requirement_detection",
            "platform_specification_analysis",
            "customization_need_identification"
        ]

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process guidelines to extract annotation interface requirements.

        Args:
            input_data: Dictionary containing guideline_content and optional project_context

        Returns:
            Dictionary with extracted annotation interface requirements
        """
        try:
            guideline_content = input_data.get("guideline_content", "")
            project_context = input_data.get("project_context", {})

            if not guideline_content:
                raise ValueError("guideline_content is required")

            # Extract annotation interface requirements
            requirements = await self._extract_interface_requirements(
                guideline_content, project_context
            )

            # Calculate confidence score
            confidence_score = self._calculate_confidence_score(requirements, guideline_content)

            # Generate extraction metadata
            extraction_metadata = self._generate_extraction_metadata(
                guideline_content, requirements
            )

            return {
                "annotation_interface_requirements": requirements.to_dict(),
                "confidence_score": confidence_score,
                "extraction_metadata": extraction_metadata,
                "processing_timestamp": datetime.utcnow().isoformat(),
                "agent_id": self.agent_id,
                "agent_version": self.version
            }

        except Exception as e:
            return {
                "error": f"Interface analysis failed: {str(e)}",
                "annotation_interface_requirements": {},
                "confidence_score": 0.0,
                "extraction_metadata": {"error": str(e)},
                "processing_timestamp": datetime.utcnow().isoformat(),
                "agent_id": self.agent_id
            }

    async def _extract_interface_requirements(
        self,
        guideline_content: str,
        project_context: Dict[str, Any]
    ) -> AnnotationInterfaceRequirementsForProjects:
        """Extract comprehensive annotation interface requirements from guidelines"""

        requirements = AnnotationInterfaceRequirementsForProjects()

        # Determine interface type
        requirements.interface_type = self._determine_interface_type(guideline_content)

        # Extract UI components
        requirements.ui_components = self._extract_ui_components(guideline_content)

        # Extract annotation tools
        requirements.annotation_tools = self._extract_annotation_tools(guideline_content)

        # Extract layout requirements
        requirements.layout_requirements = self._extract_layout_requirements(guideline_content)

        # Extract interaction modes
        requirements.interaction_modes = self._extract_interaction_modes(guideline_content)

        # Extract collaboration features
        requirements.collaboration_features = self._extract_collaboration_features(guideline_content)

        # Extract accessibility requirements
        requirements.accessibility_requirements = self._extract_accessibility_requirements(guideline_content)

        # Extract platform requirements
        requirements.platform_requirements = self._extract_platform_requirements(guideline_content)

        # Extract customization needs
        requirements.customization_needs = self._extract_customization_needs(guideline_content)

        # Extract performance requirements
        requirements.performance_requirements = self._extract_performance_requirements(guideline_content)

        # Extract workflow integration
        requirements.workflow_integration = self._extract_workflow_integration(guideline_content)

        return requirements

    def _determine_interface_type(self, content: str) -> str:
        """Determine whether standard, custom, or hybrid interface is needed"""
        content_lower = content.lower()

        custom_indicators = ["custom interface", "specialized ui", "bespoke", "tailored", "unique interface"]
        hybrid_indicators = ["extend", "customize", "modify existing", "enhance standard"]

        custom_count = sum(1 for indicator in custom_indicators if indicator in content_lower)
        hybrid_count = sum(1 for indicator in hybrid_indicators if indicator in content_lower)

        if custom_count >= 2:
            return "custom"
        elif hybrid_count >= 1:
            return "hybrid"
        else:
            return "standard"

    def _extract_ui_components(self, content: str) -> List[Dict[str, Any]]:
        """Extract UI components mentioned in guidelines"""
        components = []
        seen_components = set()

        for pattern in self.ui_component_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                component_text = match.group(0)
                component_type = self._classify_ui_component(component_text)

                if component_type not in seen_components:
                    seen_components.add(component_type)
                    components.append({
                        "type": component_type,
                        "description": component_text.strip(),
                        "required": self._is_required_component(component_text),
                        "placement": self._determine_placement(component_text)
                    })

        return components

    def _extract_annotation_tools(self, content: str) -> List[str]:
        """Extract annotation tools and capabilities"""
        tools = set()

        for pattern in self.annotation_tool_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                tool_text = match.group(0).lower()

                # Map to standard tool names
                if "bounding" in tool_text or "bbox" in tool_text or "rectangle" in tool_text:
                    tools.add("bounding_box")
                elif "polygon" in tool_text or "segmentation" in tool_text:
                    tools.add("polygon_segmentation")
                elif "point" in tool_text or "landmark" in tool_text or "keypoint" in tool_text:
                    tools.add("point_annotation")
                elif "text" in tool_text or "label" in tool_text:
                    tools.add("text_labeling")
                elif "classification" in tool_text or "categorization" in tool_text:
                    tools.add("classification")
                elif "highlight" in tool_text:
                    tools.add("text_highlighting")
                elif "measurement" in tool_text or "ruler" in tool_text:
                    tools.add("measurement_tool")
                elif "drawing" in tool_text or "sketching" in tool_text:
                    tools.add("freehand_drawing")

        # Also check for specific domain tools
        if "medical" in content.lower() or "radiology" in content.lower():
            tools.add("medical_annotation_tools")
        if "video" in content.lower():
            tools.add("video_annotation_tools")
        if "audio" in content.lower() or "transcript" in content.lower():
            tools.add("audio_annotation_tools")

        return list(tools)

    def _extract_layout_requirements(self, content: str) -> Dict[str, Any]:
        """Extract layout and design requirements"""
        layout = {
            "layout_type": "standard",
            "panels": [],
            "split_view": False,
            "fullscreen_mode": False,
            "dark_mode": False,
            "customizable_layout": False
        }

        content_lower = content.lower()

        # Check for layout types
        if "split" in content_lower and ("view" in content_lower or "screen" in content_lower):
            layout["split_view"] = True
            layout["layout_type"] = "split"

        if "fullscreen" in content_lower or "full screen" in content_lower:
            layout["fullscreen_mode"] = True

        if "dark mode" in content_lower or "dark theme" in content_lower:
            layout["dark_mode"] = True

        if "customizable" in content_lower and "layout" in content_lower:
            layout["customizable_layout"] = True

        # Extract panel requirements
        panel_keywords = ["sidebar", "toolbar", "panel", "pane", "dock"]
        for keyword in panel_keywords:
            if keyword in content_lower:
                layout["panels"].append(keyword)

        return layout

    def _extract_interaction_modes(self, content: str) -> List[str]:
        """Extract supported interaction modes"""
        modes = set()

        for pattern in self.interaction_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                interaction_text = match.group(0).lower()

                if any(mouse_action in interaction_text for mouse_action in ["click", "drag", "hover"]):
                    modes.add("mouse")
                if "keyboard" in interaction_text or "shortcut" in interaction_text:
                    modes.add("keyboard")
                if any(touch_action in interaction_text for touch_action in ["touch", "tap", "swipe"]):
                    modes.add("touch")
                if "gesture" in interaction_text or "pinch" in interaction_text:
                    modes.add("gesture")
                if "voice" in interaction_text or "speech" in interaction_text:
                    modes.add("voice")

        return list(modes)

    def _extract_collaboration_features(self, content: str) -> List[str]:
        """Extract collaboration and multi-user features"""
        features = set()

        for pattern in self.collaboration_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                collab_text = match.group(0).lower()

                if "multi" in collab_text and "user" in collab_text:
                    features.add("multi_user_support")
                if "comment" in collab_text or "feedback" in collab_text:
                    features.add("commenting_system")
                if "review" in collab_text or "approve" in collab_text:
                    features.add("review_workflow")
                if "assign" in collab_text or "delegate" in collab_text:
                    features.add("task_assignment")
                if "track" in collab_text or "monitor" in collab_text:
                    features.add("progress_tracking")
                if "conflict" in collab_text or "disagreement" in collab_text:
                    features.add("conflict_resolution")
                if "consensus" in collab_text or "voting" in collab_text:
                    features.add("consensus_mechanism")
                if "chat" in collab_text:
                    features.add("real_time_chat")

        return list(features)

    def _extract_accessibility_requirements(self, content: str) -> List[str]:
        """Extract accessibility requirements"""
        requirements = set()

        for pattern in self.accessibility_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                access_text = match.group(0).lower()

                if "wcag" in access_text:
                    requirements.add("WCAG_compliance")
                if "508" in access_text:
                    requirements.add("Section_508_compliance")
                if "screen" in access_text and "reader" in access_text:
                    requirements.add("screen_reader_support")
                if "color" in access_text and "blind" in access_text:
                    requirements.add("color_blind_support")
                if "keyboard" in access_text:
                    requirements.add("keyboard_navigation")
                if "contrast" in access_text:
                    requirements.add("high_contrast_mode")
                if "aria" in access_text:
                    requirements.add("ARIA_labels")

        return list(requirements)

    def _extract_platform_requirements(self, content: str) -> Dict[str, Any]:
        """Extract platform and device requirements"""
        platform = {
            "primary_platform": "web",
            "supported_platforms": [],
            "browsers": [],
            "mobile_support": False,
            "offline_capability": False,
            "responsive_design": False
        }

        content_lower = content.lower()

        # Check platforms
        if "desktop" in content_lower:
            platform["supported_platforms"].append("desktop")
        if "mobile" in content_lower:
            platform["mobile_support"] = True
            platform["supported_platforms"].append("mobile")
        if "tablet" in content_lower:
            platform["supported_platforms"].append("tablet")

        # Check browsers
        browser_names = ["chrome", "firefox", "safari", "edge", "ie", "internet explorer"]
        for browser in browser_names:
            if browser in content_lower:
                platform["browsers"].append(browser)

        # Check capabilities
        if "offline" in content_lower:
            platform["offline_capability"] = True
        if "responsive" in content_lower:
            platform["responsive_design"] = True

        # Determine primary platform
        if "native" in content_lower:
            platform["primary_platform"] = "native"
        elif "mobile" in content_lower and "app" in content_lower:
            platform["primary_platform"] = "mobile_app"

        return platform

    def _extract_customization_needs(self, content: str) -> List[Dict[str, Any]]:
        """Extract customization requirements"""
        customizations = []

        customization_patterns = [
            r"(?i)(custom|customize|personalize|configure)\s+([^.]+)",
            r"(?i)(white.?label|brand|theme)\s+([^.]+)",
            r"(?i)(adapt|modify|extend)\s+(?:the\s+)?([^.]+)"
        ]

        for pattern in customization_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                customization = {
                    "type": self._classify_customization_type(match.group(0)),
                    "description": match.group(0).strip(),
                    "scope": self._determine_customization_scope(match.group(0))
                }
                customizations.append(customization)

        return customizations

    def _extract_performance_requirements(self, content: str) -> Dict[str, Any]:
        """Extract performance requirements"""
        performance = {
            "response_time": "standard",
            "concurrent_users": None,
            "data_volume": None,
            "real_time_updates": False,
            "auto_save": False
        }

        content_lower = content.lower()

        # Check response time
        response_pattern = r"(?i)(?:response|load|loading)\s+(?:time|speed)\s*(?:of|less\s+than|below|under)?\s*(\d+)\s*(ms|milliseconds?|seconds?)"
        response_matches = re.finditer(response_pattern, content)
        for match in response_matches:
            value = int(match.group(1))
            unit = match.group(2).lower()
            if "ms" in unit or "millisecond" in unit:
                performance["response_time"] = f"{value}ms"
            else:
                performance["response_time"] = f"{value}s"

        # Check concurrent users
        user_pattern = r"(?i)(\d+)\s+(?:concurrent|simultaneous)\s+(?:users?|annotators?)"
        user_matches = re.finditer(user_pattern, content)
        for match in user_matches:
            performance["concurrent_users"] = int(match.group(1))

        # Check for real-time updates
        if "real-time" in content_lower or "realtime" in content_lower:
            performance["real_time_updates"] = True

        # Check for auto-save
        if "auto-save" in content_lower or "autosave" in content_lower:
            performance["auto_save"] = True

        return performance

    def _extract_workflow_integration(self, content: str) -> Dict[str, Any]:
        """Extract workflow integration requirements"""
        workflow = {
            "integrated_workflow": False,
            "workflow_stages": [],
            "handoff_mechanism": None,
            "quality_gates": False,
            "review_stages": False
        }

        content_lower = content.lower()

        # Check for workflow integration
        if "workflow" in content_lower:
            workflow["integrated_workflow"] = True

        # Extract workflow stages
        stage_patterns = [
            r"(?i)(annotation|review|validation|approval|QA)\s+(?:stage|phase|step)",
            r"(?i)(?:first|then|next|finally)\s+([^.]+?)\s+(?:stage|phase|step)"
        ]

        for pattern in stage_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                stage_text = match.group(0).lower()
                if "annotation" in stage_text:
                    workflow["workflow_stages"].append("annotation")
                elif "review" in stage_text:
                    workflow["workflow_stages"].append("review")
                    workflow["review_stages"] = True
                elif "validation" in stage_text:
                    workflow["workflow_stages"].append("validation")
                elif "approval" in stage_text:
                    workflow["workflow_stages"].append("approval")
                elif "qa" in stage_text or "quality" in stage_text:
                    workflow["workflow_stages"].append("quality_assurance")
                    workflow["quality_gates"] = True

        return workflow

    def _classify_ui_component(self, text: str) -> str:
        """Classify the type of UI component"""
        text_lower = text.lower()

        if "button" in text_lower:
            return "button"
        elif "dropdown" in text_lower or "select" in text_lower:
            return "dropdown"
        elif "checkbox" in text_lower:
            return "checkbox"
        elif "radio" in text_lower:
            return "radio_button"
        elif "text" in text_lower:
            if "area" in text_lower:
                return "textarea"
            else:
                return "textfield"
        elif "slider" in text_lower:
            return "slider"
        elif "panel" in text_lower:
            return "panel"
        elif "sidebar" in text_lower:
            return "sidebar"
        elif "toolbar" in text_lower:
            return "toolbar"
        elif "table" in text_lower:
            return "table"
        elif "grid" in text_lower:
            return "grid"
        elif "canvas" in text_lower:
            return "canvas"
        else:
            return "generic_component"

    def _is_required_component(self, text: str) -> bool:
        """Determine if a component is required"""
        required_indicators = ["must", "required", "mandatory", "essential", "necessary"]
        text_lower = text.lower()
        return any(indicator in text_lower for indicator in required_indicators)

    def _determine_placement(self, text: str) -> str:
        """Determine component placement"""
        text_lower = text.lower()

        if "top" in text_lower:
            return "top"
        elif "bottom" in text_lower:
            return "bottom"
        elif "left" in text_lower or "sidebar" in text_lower:
            return "left"
        elif "right" in text_lower:
            return "right"
        elif "center" in text_lower:
            return "center"
        else:
            return "auto"

    def _classify_customization_type(self, text: str) -> str:
        """Classify type of customization"""
        text_lower = text.lower()

        if "theme" in text_lower or "brand" in text_lower or "white" in text_lower:
            return "branding"
        elif "field" in text_lower or "form" in text_lower:
            return "form_fields"
        elif "workflow" in text_lower:
            return "workflow"
        elif "layout" in text_lower or "ui" in text_lower:
            return "layout"
        else:
            return "general"

    def _determine_customization_scope(self, text: str) -> str:
        """Determine scope of customization"""
        text_lower = text.lower()

        if "global" in text_lower or "entire" in text_lower or "all" in text_lower:
            return "global"
        elif "project" in text_lower or "specific" in text_lower:
            return "project_specific"
        else:
            return "component_level"

    def _calculate_confidence_score(
        self,
        requirements: AnnotationInterfaceRequirementsForProjects,
        content: str
    ) -> float:
        """Calculate confidence score based on extraction completeness"""

        # Weight different components
        weights = {
            "ui_components": 0.20,
            "annotation_tools": 0.25,
            "interaction_modes": 0.10,
            "collaboration": 0.15,
            "accessibility": 0.10,
            "platform": 0.10,
            "customization": 0.10
        }

        score = 0.0

        # Calculate scores for each component
        if requirements.ui_components:
            score += weights["ui_components"]

        if requirements.annotation_tools:
            score += weights["annotation_tools"]

        if requirements.interaction_modes:
            score += weights["interaction_modes"]

        if requirements.collaboration_features:
            score += weights["collaboration"]

        if requirements.accessibility_requirements:
            score += weights["accessibility"]

        if requirements.platform_requirements.get("supported_platforms"):
            score += weights["platform"]

        if requirements.customization_needs:
            score += weights["customization"]

        # Boost score if content is comprehensive
        content_length = len(content)
        if content_length > 5000:
            score = min(1.0, score * 1.1)
        elif content_length < 1000:
            score = score * 0.8

        return round(score, 2)

    def _generate_extraction_metadata(
        self,
        content: str,
        requirements: AnnotationInterfaceRequirementsForProjects
    ) -> Dict[str, Any]:
        """Generate metadata about the extraction process"""

        return {
            "content_length": len(content),
            "extraction_timestamp": datetime.utcnow().isoformat(),
            "interface_type": requirements.interface_type,
            "ui_components_found": len(requirements.ui_components),
            "annotation_tools_found": len(requirements.annotation_tools),
            "interaction_modes_found": len(requirements.interaction_modes),
            "collaboration_features_found": len(requirements.collaboration_features),
            "accessibility_requirements_found": len(requirements.accessibility_requirements),
            "customization_needs_found": len(requirements.customization_needs),
            "platform_support": requirements.platform_requirements.get("primary_platform", "unknown")
        }
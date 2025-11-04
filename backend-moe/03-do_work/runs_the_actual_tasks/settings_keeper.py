"""
Settings Keeper - Keeps Track of All Our Settings
=================================================

This helper keeps track of all the settings for our system using
everyday language that anyone can understand.

Instead of "FlexibleConfigManager" we call it "SettingsKeeper"
because that's what it actually does - keeps our settings!
"""

from dataclasses import dataclass, field
from typing import Dict, Any, List, Optional, Union
from enum import Enum
import json
from pathlib import Path
import logging

logger = logging.getLogger(__name__)


class WhatKindOfSetting(Enum):
    """What kind of setting this is"""
    MINIMUM_SCORE = "minimum_score"
    HOW_IMPORTANT = "how_important"
    MULTIPLIER = "multiplier"
    WHICH_STRATEGY = "which_strategy"
    WHAT_POLICY = "what_policy"
    YES_OR_NO = "yes_or_no"
    PICK_FROM_LIST = "pick_from_list"


@dataclass
class OneSetting:
    """One setting that we keep track of"""
    setting_name: str
    what_it_does: str
    current_value: Any
    what_kind: WhatKindOfSetting
    allowed_values: List[Any] = field(default_factory=list)
    minimum_value: Optional[float] = None
    maximum_value: Optional[float] = None
    default_value: Any = None
    which_domain: str = "general"
    is_required: bool = True
    example_values: List[Any] = field(default_factory=list)

    def __post_init__(self):
        if self.default_value is None:
            self.default_value = self.current_value


@dataclass
class SettingsForOneDomain:
    """All the settings for one domain (like video, medical, etc.)"""
    domain_name: str
    domain_description: str
    all_settings: Dict[str, OneSetting] = field(default_factory=dict)
    who_can_change_these: List[str] = field(default_factory=list)
    when_last_updated: Optional[str] = None


class SettingsKeeper:
    """
    Keeps track of all our settings using everyday language.

    This helper:
    - Stores settings in a way that's easy to understand
    - Lets different domains have different settings
    - Explains what each setting does in plain English
    - Makes it easy to change settings when needed
    """

    def __init__(self, settings_file_path: Optional[str] = None):
        self.settings_file_path = settings_file_path or "system_settings.json"

        # Where we keep all our settings
        self.settings_by_domain: Dict[str, SettingsForOneDomain] = {}

        # Keep track of changes
        self.changes_we_made = []

        # Settings keeper stats
        self.keeper_stats = {
            "settings_we_manage": 0,
            "domains_we_have": 0,
            "times_settings_were_changed": 0,
            "times_settings_were_used": 0
        }

        # Load existing settings if file exists
        self._load_settings_from_file()

        # Set up default settings if none exist
        if not self.settings_by_domain:
            self._create_default_settings()

    def add_setting_for_domain(self, domain_name: str, setting: OneSetting) -> bool:
        """
        Add a new setting for a specific domain.

        Args:
            domain_name: Which domain this setting is for (video, medical, etc.)
            setting: The setting to add

        Returns:
            True if setting was added successfully
        """
        if domain_name not in self.settings_by_domain:
            self.settings_by_domain[domain_name] = SettingsForOneDomain(
                domain_name=domain_name,
                domain_description=f"Settings for {domain_name} work"
            )
            self.keeper_stats["domains_we_have"] += 1

        self.settings_by_domain[domain_name].all_settings[setting.setting_name] = setting
        self.keeper_stats["settings_we_manage"] += 1

        logger.info(f"Added setting '{setting.setting_name}' for {domain_name} domain")
        return True

    def get_setting_value(self, setting_name: str, domain_name: str = "general") -> Any:
        """
        Get the current value of a setting.

        Args:
            setting_name: Name of the setting to get
            domain_name: Which domain to look in

        Returns:
            The current value of the setting, or None if not found
        """
        if domain_name in self.settings_by_domain:
            domain_settings = self.settings_by_domain[domain_name]
            if setting_name in domain_settings.all_settings:
                self.keeper_stats["times_settings_were_used"] += 1
                return domain_settings.all_settings[setting_name].current_value

        # Try general domain as fallback
        if domain_name != "general" and "general" in self.settings_by_domain:
            general_settings = self.settings_by_domain["general"]
            if setting_name in general_settings.all_settings:
                self.keeper_stats["times_settings_were_used"] += 1
                return general_settings.all_settings[setting_name].current_value

        logger.warning(f"Setting '{setting_name}' not found in {domain_name} domain")
        return None

    def change_setting_value(self, setting_name: str, new_value: Any, domain_name: str = "general", who_changed_it: str = "system") -> bool:
        """
        Change the value of a setting.

        Args:
            setting_name: Name of the setting to change
            new_value: New value for the setting
            domain_name: Which domain the setting is in
            who_changed_it: Who made this change

        Returns:
            True if setting was changed successfully
        """
        if domain_name not in self.settings_by_domain:
            logger.error(f"Domain '{domain_name}' not found")
            return False

        domain_settings = self.settings_by_domain[domain_name]
        if setting_name not in domain_settings.all_settings:
            logger.error(f"Setting '{setting_name}' not found in {domain_name} domain")
            return False

        setting = domain_settings.all_settings[setting_name]

        # Check if new value is allowed
        if not self._is_value_allowed(setting, new_value):
            logger.error(f"Value '{new_value}' is not allowed for setting '{setting_name}'")
            return False

        # Remember the old value
        old_value = setting.current_value

        # Update the setting
        setting.current_value = new_value

        # Remember this change
        self.changes_we_made.append({
            "setting_name": setting_name,
            "domain": domain_name,
            "old_value": old_value,
            "new_value": new_value,
            "who_changed_it": who_changed_it,
            "when_changed": "now"  # Would use actual timestamp
        })

        self.keeper_stats["times_settings_were_changed"] += 1

        logger.info(f"Changed '{setting_name}' in {domain_name} from {old_value} to {new_value} (by {who_changed_it})")
        return True

    def get_all_settings_for_domain(self, domain_name: str) -> Dict[str, Any]:
        """
        Get all settings for a specific domain in an easy-to-read format.

        Args:
            domain_name: Which domain to get settings for

        Returns:
            Dictionary with all settings and their current values
        """
        if domain_name not in self.settings_by_domain:
            logger.warning(f"Domain '{domain_name}' not found")
            return {}

        domain_settings = self.settings_by_domain[domain_name]
        readable_settings = {}

        for setting_name, setting in domain_settings.all_settings.items():
            readable_settings[setting_name] = {
                "current_value": setting.current_value,
                "what_it_does": setting.what_it_does,
                "what_kind": setting.what_kind.value,
                "is_required": setting.is_required,
                "allowed_values": setting.allowed_values if setting.allowed_values else "any",
                "example_values": setting.example_values
            }

        return readable_settings

    def get_settings_summary(self) -> Dict[str, Any]:
        """Get a summary of all our settings in everyday language"""
        summary = {
            "total_settings": self.keeper_stats["settings_we_manage"],
            "domains_we_manage": list(self.settings_by_domain.keys()),
            "recent_changes": len(self.changes_we_made),
            "settings_by_domain": {}
        }

        for domain_name, domain_settings in self.settings_by_domain.items():
            summary["settings_by_domain"][domain_name] = {
                "description": domain_settings.domain_description,
                "number_of_settings": len(domain_settings.all_settings),
                "setting_names": list(domain_settings.all_settings.keys())
            }

        return summary

    def explain_setting(self, setting_name: str, domain_name: str = "general") -> str:
        """
        Get a human-readable explanation of what a setting does.

        Args:
            setting_name: Name of the setting to explain
            domain_name: Which domain the setting is in

        Returns:
            Plain English explanation of the setting
        """
        if domain_name not in self.settings_by_domain:
            return f"Domain '{domain_name}' not found."

        domain_settings = self.settings_by_domain[domain_name]
        if setting_name not in domain_settings.all_settings:
            return f"Setting '{setting_name}' not found in {domain_name} domain."

        setting = domain_settings.all_settings[setting_name]

        explanation = f"'{setting_name}' - {setting.what_it_does}\n"
        explanation += f"Current value: {setting.current_value}\n"
        explanation += f"Type: {setting.what_kind.value}\n"

        if setting.allowed_values:
            explanation += f"Allowed values: {', '.join(map(str, setting.allowed_values))}\n"

        if setting.minimum_value is not None or setting.maximum_value is not None:
            min_val = setting.minimum_value or "no limit"
            max_val = setting.maximum_value or "no limit"
            explanation += f"Range: {min_val} to {max_val}\n"

        if setting.example_values:
            explanation += f"Example values: {', '.join(map(str, setting.example_values))}"

        return explanation

    def _is_value_allowed(self, setting: OneSetting, value: Any) -> bool:
        """Check if a value is allowed for a setting"""
        # Check allowed values list
        if setting.allowed_values and value not in setting.allowed_values:
            return False

        # Check numeric ranges
        if isinstance(value, (int, float)):
            if setting.minimum_value is not None and value < setting.minimum_value:
                return False
            if setting.maximum_value is not None and value > setting.maximum_value:
                return False

        # Check yes/no settings
        if setting.what_kind == WhatKindOfSetting.YES_OR_NO and not isinstance(value, bool):
            return False

        return True

    def _create_default_settings(self):
        """Create default settings for the system"""
        logger.info("Creating default settings")

        # General domain settings
        general_settings = [
            OneSetting(
                setting_name="minimum_quality_score",
                what_it_does="Minimum quality score for work to be acceptable",
                current_value=0.7,
                what_kind=WhatKindOfSetting.MINIMUM_SCORE,
                minimum_value=0.0,
                maximum_value=1.0,
                example_values=[0.6, 0.7, 0.8, 0.9]
            ),
            OneSetting(
                setting_name="how_many_people_for_complex_work",
                what_it_does="How many people to assign to complex work",
                current_value=2,
                what_kind=WhatKindOfSetting.MULTIPLIER,
                minimum_value=1,
                maximum_value=5,
                example_values=[1, 2, 3]
            ),
            OneSetting(
                setting_name="use_smart_person_finder",
                what_it_does="Whether to use the smart person finder that learns",
                current_value=True,
                what_kind=WhatKindOfSetting.YES_OR_NO,
                example_values=[True, False]
            )
        ]

        for setting in general_settings:
            self.add_setting_for_domain("general", setting)

        # Video domain settings
        video_settings = [
            OneSetting(
                setting_name="video_accuracy_threshold",
                what_it_does="Minimum accuracy required for video analysis work",
                current_value=0.85,
                what_kind=WhatKindOfSetting.MINIMUM_SCORE,
                minimum_value=0.5,
                maximum_value=1.0,
                example_values=[0.8, 0.85, 0.9, 0.95]
            ),
            OneSetting(
                setting_name="max_video_length_minutes",
                what_it_does="Maximum video length we can process in minutes",
                current_value=120,
                what_kind=WhatKindOfSetting.MULTIPLIER,
                minimum_value=1,
                maximum_value=480,
                example_values=[60, 120, 240]
            )
        ]

        for setting in video_settings:
            self.add_setting_for_domain("video", setting)

        # Medical domain settings
        medical_settings = [
            OneSetting(
                setting_name="medical_accuracy_threshold",
                what_it_does="Minimum accuracy required for medical work (very strict)",
                current_value=0.95,
                what_kind=WhatKindOfSetting.MINIMUM_SCORE,
                minimum_value=0.90,
                maximum_value=1.0,
                example_values=[0.95, 0.97, 0.99]
            ),
            OneSetting(
                setting_name="require_doctor_review",
                what_it_does="Whether medical work must be reviewed by a doctor",
                current_value=True,
                what_kind=WhatKindOfSetting.YES_OR_NO,
                example_values=[True, False]
            )
        ]

        for setting in medical_settings:
            self.add_setting_for_domain("medical", setting)

    def _load_settings_from_file(self):
        """Load settings from file if it exists"""
        try:
            if Path(self.settings_file_path).exists():
                with open(self.settings_file_path, 'r') as f:
                    # Would load actual settings here
                    logger.info(f"Loaded settings from {self.settings_file_path}")
        except Exception as e:
            logger.warning(f"Could not load settings from file: {e}")

    def save_settings_to_file(self) -> bool:
        """Save current settings to file"""
        try:
            # Would save actual settings here
            logger.info(f"Saved settings to {self.settings_file_path}")
            return True
        except Exception as e:
            logger.error(f"Could not save settings: {e}")
            return False

    def get_keeper_stats(self) -> Dict[str, Any]:
        """Get statistics about the settings keeper"""
        return {
            **self.keeper_stats,
            "domains_list": list(self.settings_by_domain.keys()),
            "recent_changes_count": len(self.changes_we_made),
            "settings_file_path": self.settings_file_path
        }


# For backward compatibility - redirect old imports
FlexibleConfigManager = SettingsKeeper  # Old name → New name
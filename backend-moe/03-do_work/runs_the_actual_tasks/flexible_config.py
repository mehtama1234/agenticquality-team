"""
DEPRECATED: This file is deprecated - use settings_keeper instead
============================================================

This file now redirects to the new crystal clear settings keeper.
All imports from this file will automatically get the crystal clear naming.

Please update your imports to:
from settings_keeper import SettingsKeeper, OneSetting, WhatKindOfSetting
"""

import warnings
import sys
import os

# Add path to the new crystal clear implementation
current_dir = os.path.dirname(__file__)
sys.path.append(current_dir)

# Import from the new crystal clear settings keeper
from settings_keeper import SettingsKeeper as SettingsKeeper
from settings_keeper import OneSetting as OneSetting
from settings_keeper import WhatKindOfSetting as WhatKindOfSetting

# Backward compatibility aliases with deprecation warnings
class ConfigurationType:
    """Backward compatibility wrapper for WhatKindOfSetting"""

    def __init__(self):
        warnings.warn(
            "ConfigurationType is deprecated. Use WhatKindOfSetting instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )

    # Legacy values for backward compatibility - map to new values
    THRESHOLD = WhatKindOfSetting.MINIMUM_SCORE
    WEIGHT = WhatKindOfSetting.HOW_IMPORTANT
    MULTIPLIER = WhatKindOfSetting.MULTIPLIER
    STRATEGY = WhatKindOfSetting.WHICH_STRATEGY
    POLICY = WhatKindOfSetting.WHAT_POLICY
    BOOLEAN = WhatKindOfSetting.YES_OR_NO
    ENUM = WhatKindOfSetting.PICK_FROM_LIST

class ConfigParameter(OneSetting):
    def __init__(self, name, value, config_type, description, min_value=None, max_value=None, valid_values=None, domain_specific=False, affects_components=None):
        warnings.warn(
            "ConfigParameter is deprecated. Use OneSetting instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__(
            setting_name=name,
            what_it_does=description,
            current_value=value,
            what_kind=config_type if isinstance(config_type, WhatKindOfSetting) else WhatKindOfSetting.MINIMUM_SCORE,
            minimum_value=min_value,
            maximum_value=max_value,
            allowed_values=valid_values or []
        )

class FlexibleConfigManager(SettingsKeeper):
    def __init__(self, config_file=None):
        warnings.warn(
            "FlexibleConfigManager is deprecated. Use SettingsKeeper instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__(config_file)

    # Legacy method names for backward compatibility
    def get(self, parameter_name, domain=None, default=None):
        warnings.warn("get is deprecated. Use get_setting_value instead.", DeprecationWarning)
        return self.get_setting_value(parameter_name, domain or "general") or default

    def set(self, parameter_name, value, domain=None):
        warnings.warn("set is deprecated. Use change_setting_value instead.", DeprecationWarning)
        return self.change_setting_value(parameter_name, value, domain or "general")

    def get_domain_profile(self, domain):
        warnings.warn("get_domain_profile is deprecated. Use get_all_settings_for_domain instead.", DeprecationWarning)
        return self.get_all_settings_for_domain(domain)

    def add_parameter(self, name, value, config_type, description, min_value=None, max_value=None, valid_values=None, domain_specific=False, affects_components=None):
        warnings.warn("add_parameter is deprecated. Use add_setting_for_domain instead.", DeprecationWarning)
        setting = OneSetting(
            setting_name=name,
            what_it_does=description,
            current_value=value,
            what_kind=WhatKindOfSetting.MINIMUM_SCORE,  # Default mapping
            minimum_value=min_value,
            maximum_value=max_value,
            allowed_values=valid_values or []
        )
        domain = "general" if not domain_specific else "specific"
        return self.add_setting_for_domain(domain, setting)

# Global configuration manager instance
config_manager = SettingsKeeper()

def get_config(parameter_name, domain=None, default=None):
    warnings.warn("get_config is deprecated. Use SettingsKeeper.get_setting_value instead.", DeprecationWarning)
    return config_manager.get_setting_value(parameter_name, domain or "general") or default

def set_config(parameter_name, value, domain=None):
    warnings.warn("set_config is deprecated. Use SettingsKeeper.change_setting_value instead.", DeprecationWarning)
    return config_manager.change_setting_value(parameter_name, value, domain or "general")

def get_domain_config(domain):
    warnings.warn("get_domain_config is deprecated. Use SettingsKeeper.get_all_settings_for_domain instead.", DeprecationWarning)
    return config_manager.get_all_settings_for_domain(domain)

# Mark this module as deprecated
warnings.warn(
    "The flexible_config module is deprecated. Please use settings_keeper for crystal clear everyday language.",
    DeprecationWarning,
    stacklevel=2
)
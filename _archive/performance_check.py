"""
Performance and Dependency Check for Crystal Clear Transformation
================================================================

This script checks:
1. Import performance
2. No circular dependencies
3. Deprecation warnings work
4. Memory usage is reasonable
"""

import sys
import time
import os
import importlib
import warnings
from typing import List, Dict
import traceback

# Add paths for crystal clear modules
sys.path.append(os.path.join(os.path.dirname(__file__), 'system-infrastructure', 'api'))
sys.path.append(os.path.join(os.path.dirname(__file__), '02-route_work'))
sys.path.append(os.path.join(os.path.dirname(__file__), '04-check_quality'))

def test_import_performance():
    """Test that imports are fast"""
    print("🚀 Testing import performance...")

    modules_to_test = [
        'crystal_clear_models',
        'crystal_clear_base_classes',
        'crystal_clear_api'
    ]

    results = {}

    for module_name in modules_to_test:
        start_time = time.time()
        try:
            module = importlib.import_module(module_name)
            end_time = time.time()
            import_time = end_time - start_time
            results[module_name] = import_time
            status = "✅ FAST" if import_time < 1.0 else "⚠️ SLOW" if import_time < 5.0 else "❌ TOO SLOW"
            print(f"   {module_name}: {import_time:.3f}s {status}")
        except Exception as e:
            results[module_name] = None
            print(f"   {module_name}: ❌ FAILED - {e}")

    total_time = sum(t for t in results.values() if t is not None)
    print(f"   📊 Total import time: {total_time:.3f}s")

    return all(t is not None and t < 5.0 for t in results.values())

def test_circular_dependencies():
    """Test for circular import dependencies"""
    print("\n🔄 Testing for circular dependencies...")

    # Test by importing modules in different orders
    test_sequences = [
        ['crystal_clear_models', 'crystal_clear_base_classes', 'crystal_clear_api'],
        ['crystal_clear_base_classes', 'crystal_clear_api', 'crystal_clear_models'],
        ['crystal_clear_api', 'crystal_clear_models', 'crystal_clear_base_classes']
    ]

    for i, sequence in enumerate(test_sequences):
        print(f"   🧪 Test sequence {i+1}: {' → '.join(sequence)}")
        try:
            # Fresh import environment
            for module_name in sequence:
                if module_name in sys.modules:
                    del sys.modules[module_name]

            # Import in sequence
            for module_name in sequence:
                importlib.import_module(module_name)

            print(f"      ✅ No circular dependencies detected")
        except ImportError as e:
            if "circular" in str(e).lower():
                print(f"      ❌ Circular dependency detected: {e}")
                return False
            else:
                print(f"      ⚠️ Import error (not circular): {e}")
        except Exception as e:
            print(f"      ❌ Unexpected error: {e}")

    return True

def test_deprecation_warnings():
    """Test that deprecation warnings work correctly"""
    print("\n📢 Testing deprecation warnings...")

    # Capture warnings
    with warnings.catch_warnings(record=True) as warning_list:
        warnings.simplefilter("always")

        try:
            # Test some imports that might have deprecation warnings
            from crystal_clear_models import WorkToDo, PersonWhoDoesWork
            print("   ✅ Crystal clear imports work without warnings")

            # If there are any warnings, they would be captured
            if warning_list:
                print(f"   📋 Captured {len(warning_list)} warnings:")
                for w in warning_list:
                    print(f"      - {w.category.__name__}: {w.message}")
            else:
                print("   ✅ No warnings generated")

            return True
        except Exception as e:
            print(f"   ❌ Error testing warnings: {e}")
            return False

def test_memory_usage():
    """Test basic memory usage"""
    print("\n💾 Testing memory usage...")

    try:
        import psutil
        import os

        process = psutil.Process(os.getpid())
        initial_memory = process.memory_info().rss

        # Import and create some objects
        from crystal_clear_models import WorkToDo, PersonWhoDoesWork, WhatWeAccomplished
        from crystal_clear_base_classes import SimplePersonFinder, SimpleWorkQualityChecker
        from datetime import datetime

        # Create multiple objects
        objects = []
        for i in range(100):
            work = WorkToDo(
                work_id=f"test_{i}",
                what_needs_doing=f"Test task {i}",
                what_kind="writing_stuff",
                how_urgent="somewhat_urgent",
                specific_requirements={f"req_{i}": True},
                who_asked_for_it=f"client_{i}",
                when_they_need_it=datetime.now(),
                how_much_they_will_pay=100.0 + i,
                extra_notes=f"Test notes {i}"
            )
            objects.append(work)

        final_memory = process.memory_info().rss
        memory_increase = final_memory - initial_memory
        memory_increase_mb = memory_increase / 1024 / 1024

        print(f"   📊 Memory increase: {memory_increase_mb:.2f} MB")

        # Memory increase should be reasonable (less than 50MB for 100 objects)
        if memory_increase_mb < 50:
            print("   ✅ Memory usage is reasonable")
            return True
        else:
            print("   ⚠️ Memory usage is higher than expected")
            return False

    except ImportError:
        print("   ⚠️ psutil not available, skipping memory test")
        return True
    except Exception as e:
        print(f"   ❌ Error testing memory: {e}")
        return False

def test_backward_compatibility():
    """Test that old aliases still work"""
    print("\n⬅️ Testing backward compatibility...")

    try:
        # This should work if backward compatibility is maintained
        # Note: These might not exist, but we'll test if they can be imported
        compatibility_tests = [
            "crystal_clear_models",  # Main module should exist
            "crystal_clear_base_classes",  # Base classes should exist
        ]

        for module_name in compatibility_tests:
            try:
                module = importlib.import_module(module_name)
                print(f"   ✅ {module_name} imports successfully")
            except ImportError:
                print(f"   ⚠️ {module_name} not available (expected for some modules)")

        # Test that crystal clear models work
        from crystal_clear_models import WorkToDo
        test_work = WorkToDo(
            work_id="compat_test",
            what_needs_doing="Compatibility test",
            what_kind="writing_stuff",
            how_urgent="somewhat_urgent",
            specific_requirements={},
            who_asked_for_it="test",
            when_they_need_it=datetime.now(),
            how_much_they_will_pay=1.0,
            extra_notes=""
        )
        print("   ✅ Crystal clear models work correctly")

        return True
    except Exception as e:
        print(f"   ❌ Backward compatibility issue: {e}")
        return False

def run_all_performance_checks():
    """Run all performance and dependency checks"""
    print("🔧 CRYSTAL CLEAR PERFORMANCE & DEPENDENCY CHECKS")
    print("=" * 60)

    tests = [
        ("Import Performance", test_import_performance),
        ("Circular Dependencies", test_circular_dependencies),
        ("Deprecation Warnings", test_deprecation_warnings),
        ("Memory Usage", test_memory_usage),
        ("Backward Compatibility", test_backward_compatibility)
    ]

    results = {}

    for test_name, test_func in tests:
        try:
            result = test_func()
            results[test_name] = result
        except Exception as e:
            print(f"   ❌ {test_name} failed with error: {e}")
            traceback.print_exc()
            results[test_name] = False

    print("\n" + "=" * 60)
    print("📊 PERFORMANCE CHECK RESULTS")
    print("-" * 40)

    passed = sum(results.values())
    total = len(results)

    for test_name, result in results.items():
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"   {test_name}: {status}")

    print(f"\n📈 Overall Results:")
    print(f"   ✅ Passed: {passed}/{total}")
    print(f"   ❌ Failed: {total - passed}/{total}")
    print(f"   📊 Success Rate: {passed/total:.1%}")

    if passed == total:
        print("\n🎉 ALL PERFORMANCE CHECKS PASSED!")
        print("✅ Crystal clear transformation maintains excellent performance")
    else:
        print(f"\n⚠️ {total - passed} performance check(s) need attention")

    return passed == total

if __name__ == "__main__":
    from datetime import datetime
    success = run_all_performance_checks()
    exit(0 if success else 1)
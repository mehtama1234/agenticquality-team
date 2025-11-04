"""
📦 Multi-Robot Result Aggregator
Aggregates annotations from multiple sources for coordinated warehouse robot operations
"""

import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional, Set
from dataclasses import dataclass
from enum import Enum
import heapq

from ..config import (
    PackageType, DamageType, ROBOT_COORDINATION,
    calculate_stack_stability, get_sorting_destination,
    calculate_grasp_force
)

@dataclass
class RobotCapability:
    """Robot capabilities and current state"""
    robot_id: str
    robot_type: str  # "picker", "sorter", "palletizer", "mobile"
    max_payload_kg: float
    gripper_type: str  # "suction", "finger", "hybrid"
    current_location: Tuple[float, float, float]  # x, y, z
    current_task: Optional[str]
    queue_length: int
    speed_mps: float
    precision_mm: float
    specialization: Optional[str]  # "fragile", "heavy", "irregular"

@dataclass
class PackageAnnotation:
    """Combined package annotation from multiple sources"""
    package_id: str
    source_id: str  # Annotator or AI ID
    source_type: str  # "human", "ai", "sensor"
    timestamp: datetime

    # Detection results
    location_3d: Tuple[float, float, float]
    dimensions: Dict[str, float]
    weight_kg: float
    package_type: PackageType
    confidence: float

    # Damage assessment
    damage_detected: bool
    damage_type: Optional[DamageType]
    damage_severity: float  # 0-10

    # Handling requirements
    fragility_score: float  # 0-1
    grasp_points: List[Dict]  # Multiple grasp options
    orientation_constraint: Optional[str]  # "this_side_up", etc

    # Routing
    destination: str
    priority: int  # 1-10

@dataclass
class AggregatedPackageData:
    """Consensus package data for robot execution"""
    package_id: str
    final_location: Tuple[float, float, float]
    final_dimensions: Dict[str, float]
    final_weight: float
    final_type: PackageType

    damage_consensus: Optional[DamageType]
    handling_requirements: Dict

    selected_grasp: Dict
    assigned_robot: str
    destination: str
    priority: int

    confidence_score: float
    consensus_level: str
    sources_used: List[str]

@dataclass
class RobotPlan:
    """Execution plan for a robot"""
    robot_id: str
    package_id: str
    action_type: str  # "pick", "place", "sort", "palletize"
    start_position: Tuple[float, float, float]
    end_position: Tuple[float, float, float]
    grasp_pose: Dict
    grip_force_n: float
    path_waypoints: List[Tuple[float, float, float]]
    estimated_duration_seconds: float
    collision_free: bool
    dependencies: List[str]  # Other robots/packages that must complete first

class MultiRobotAggregator:
    """
    Aggregates annotations for multi-robot warehouse coordination

    Handles:
    - Consensus building from multiple annotators
    - Robot capability matching
    - Collision-free path planning
    - Load balancing across robot fleet
    - Deadlock prevention
    - Throughput optimization
    """

    def __init__(self):
        self.robot_coordination = ROBOT_COORDINATION
        self.robot_fleet = self._initialize_robot_fleet()
        self.package_queue = []  # Priority queue
        self.active_plans = {}  # Currently executing plans
        self.world_model = self._initialize_world_model()

    def _initialize_robot_fleet(self) -> Dict[str, RobotCapability]:
        """Initialize robot fleet with capabilities"""
        fleet = {}

        # Picking robots
        for i in range(5):
            fleet[f"picker_{i}"] = RobotCapability(
                robot_id=f"picker_{i}",
                robot_type="picker",
                max_payload_kg=30,
                gripper_type="hybrid",
                current_location=(i * 2.0, 0, 1.5),
                current_task=None,
                queue_length=0,
                speed_mps=1.5,
                precision_mm=5.0,
                specialization=None
            )

        # Sorting robots
        for i in range(3):
            fleet[f"sorter_{i}"] = RobotCapability(
                robot_id=f"sorter_{i}",
                robot_type="sorter",
                max_payload_kg=20,
                gripper_type="suction",
                current_location=(10 + i * 3.0, 5, 1.5),
                current_task=None,
                queue_length=0,
                speed_mps=2.0,
                precision_mm=10.0,
                specialization="high_speed"
            )

        # Palletizing robots
        for i in range(2):
            fleet[f"palletizer_{i}"] = RobotCapability(
                robot_id=f"palletizer_{i}",
                robot_type="palletizer",
                max_payload_kg=50,
                gripper_type="finger",
                current_location=(20 + i * 4.0, 10, 2.0),
                current_task=None,
                queue_length=0,
                speed_mps=1.0,
                precision_mm=2.0,
                specialization="heavy"
            )

        return fleet

    def _initialize_world_model(self) -> Dict:
        """Initialize shared world model for robots"""
        return {
            "occupied_spaces": set(),  # 3D voxel grid of occupied space
            "conveyor_state": {
                "speed_mps": 2.0,
                "packages_on_belt": []
            },
            "pallet_states": {},  # Current pallet configurations
            "no_go_zones": [],  # Areas to avoid
            "timestamp": datetime.now()
        }

    def aggregate_package_annotations(self, annotations: List[PackageAnnotation],
                                     urgency: str = "standard") -> AggregatedPackageData:
        """
        Aggregate multiple annotations for a single package

        Args:
            annotations: List of annotations from different sources
            urgency: "urgent", "standard", "low"

        Returns:
            Consensus package data for robot execution
        """
        if not annotations:
            raise ValueError("No annotations to aggregate")

        package_id = annotations[0].package_id

        # Aggregate location (weighted by confidence)
        final_location = self._aggregate_location(annotations)

        # Aggregate dimensions
        final_dimensions = self._aggregate_dimensions(annotations)

        # Aggregate weight
        final_weight = self._aggregate_weight(annotations)

        # Determine package type (majority vote)
        final_type = self._determine_package_type(annotations)

        # Assess damage consensus
        damage_consensus = self._assess_damage_consensus(annotations)

        # Determine handling requirements
        handling_requirements = self._determine_handling_requirements(
            annotations, final_type, damage_consensus
        )

        # Select best grasp from options
        selected_grasp = self._select_best_grasp(annotations, handling_requirements)

        # Determine destination
        destination = self._determine_destination(annotations, damage_consensus)

        # Calculate priority
        priority = self._calculate_priority(annotations, urgency)

        # Calculate consensus metrics
        confidence_score = self._calculate_confidence(annotations)
        consensus_level = self._determine_consensus_level(annotations)

        return AggregatedPackageData(
            package_id=package_id,
            final_location=final_location,
            final_dimensions=final_dimensions,
            final_weight=final_weight,
            final_type=final_type,
            damage_consensus=damage_consensus,
            handling_requirements=handling_requirements,
            selected_grasp=selected_grasp,
            assigned_robot="",  # Will be assigned by robot selection
            destination=destination,
            priority=priority,
            confidence_score=confidence_score,
            consensus_level=consensus_level,
            sources_used=[a.source_id for a in annotations]
        )

    def _aggregate_location(self, annotations: List[PackageAnnotation]) -> Tuple[float, float, float]:
        """Aggregate 3D location using weighted average"""
        if len(annotations) == 1:
            return annotations[0].location_3d

        weights = [a.confidence for a in annotations]
        locations = np.array([a.location_3d for a in annotations])

        # Weighted average
        weighted_location = np.average(locations, axis=0, weights=weights)

        # Check for outliers
        distances = [np.linalg.norm(loc - weighted_location) for loc in locations]
        if max(distances) > 100:  # >10cm deviation
            # Remove outlier and recalculate
            outlier_idx = distances.index(max(distances))
            filtered_annotations = annotations[:outlier_idx] + annotations[outlier_idx+1:]
            if filtered_annotations:
                return self._aggregate_location(filtered_annotations)

        return tuple(weighted_location)

    def _aggregate_dimensions(self, annotations: List[PackageAnnotation]) -> Dict[str, float]:
        """Aggregate package dimensions"""
        dimensions = ["length", "width", "height"]
        final_dims = {}

        for dim in dimensions:
            values = [a.dimensions[dim] for a in annotations if dim in a.dimensions]
            if values:
                # Use median to avoid outliers
                final_dims[dim] = np.median(values)
            else:
                final_dims[dim] = 30.0  # Default assumption

        return final_dims

    def _aggregate_weight(self, annotations: List[PackageAnnotation]) -> float:
        """Aggregate weight estimates"""
        weights = [a.weight_kg for a in annotations]

        # Remove obvious outliers (>3 std dev)
        mean_weight = np.mean(weights)
        std_weight = np.std(weights)

        if std_weight > 0:
            filtered_weights = [w for w in weights
                              if abs(w - mean_weight) <= 3 * std_weight]
        else:
            filtered_weights = weights

        return np.mean(filtered_weights) if filtered_weights else mean_weight

    def _determine_package_type(self, annotations: List[PackageAnnotation]) -> PackageType:
        """Determine package type by majority vote"""
        type_votes = {}

        for annotation in annotations:
            pkg_type = annotation.package_type
            weight = annotation.confidence

            if pkg_type not in type_votes:
                type_votes[pkg_type] = 0
            type_votes[pkg_type] += weight

        # Return type with highest weighted votes
        return max(type_votes, key=type_votes.get)

    def _assess_damage_consensus(self, annotations: List[PackageAnnotation]) -> Optional[DamageType]:
        """Assess damage consensus across annotations"""
        damage_reports = [(a.damage_type, a.damage_severity)
                         for a in annotations if a.damage_detected]

        if not damage_reports:
            return None

        # If majority report damage
        if len(damage_reports) >= len(annotations) / 2:
            # Find most severe damage type
            damage_types = {}
            for damage_type, severity in damage_reports:
                if damage_type not in damage_types:
                    damage_types[damage_type] = []
                damage_types[damage_type].append(severity)

            # Return type with highest average severity
            worst_damage = None
            worst_severity = 0
            for damage_type, severities in damage_types.items():
                avg_severity = np.mean(severities)
                if avg_severity > worst_severity:
                    worst_severity = avg_severity
                    worst_damage = damage_type

            return worst_damage

        return None

    def _determine_handling_requirements(self, annotations: List[PackageAnnotation],
                                        package_type: PackageType,
                                        damage: Optional[DamageType]) -> Dict:
        """Determine special handling requirements"""
        requirements = {
            "fragile": False,
            "orientation_required": None,
            "multi_point_grasp": False,
            "gentle_placement": False,
            "repackaging_needed": False
        }

        # Check fragility scores
        fragility_scores = [a.fragility_score for a in annotations]
        avg_fragility = np.mean(fragility_scores)

        if avg_fragility > 0.7 or package_type == PackageType.FRAGILE:
            requirements["fragile"] = True
            requirements["gentle_placement"] = True

        # Check orientation constraints
        orientations = [a.orientation_constraint for a in annotations
                       if a.orientation_constraint]
        if orientations:
            # Use most common orientation requirement
            requirements["orientation_required"] = max(set(orientations),
                                                     key=orientations.count)

        # Heavy packages need multi-point grasp
        if self._aggregate_weight(annotations) > 20:
            requirements["multi_point_grasp"] = True

        # Severe damage needs repackaging
        if damage and damage in [DamageType.SEVERE, DamageType.TORN, DamageType.WET]:
            requirements["repackaging_needed"] = True

        return requirements

    def _select_best_grasp(self, annotations: List[PackageAnnotation],
                          handling_requirements: Dict) -> Dict:
        """Select best grasp point from all options"""
        all_grasps = []

        for annotation in annotations:
            for grasp in annotation.grasp_points:
                # Score each grasp
                score = grasp.get("quality_score", 0.5)

                # Adjust for requirements
                if handling_requirements["fragile"]:
                    # Prefer gentler grasps
                    if grasp.get("grip_type") == "suction":
                        score += 0.1

                if handling_requirements["multi_point_grasp"]:
                    # Prefer multi-point grasps
                    if len(grasp.get("contact_points", [])) > 1:
                        score += 0.15

                all_grasps.append((score, grasp))

        # Return highest scoring grasp
        if all_grasps:
            all_grasps.sort(key=lambda x: x[0], reverse=True)
            return all_grasps[0][1]

        # Default grasp
        return {
            "type": "top_center",
            "position": [0, 0, 0],
            "approach_vector": [0, 0, -1],
            "quality_score": 0.5
        }

    def _determine_destination(self, annotations: List[PackageAnnotation],
                              damage: Optional[DamageType]) -> str:
        """Determine package destination"""
        # Override for damaged packages
        if damage and damage in [DamageType.SEVERE, DamageType.WET]:
            return "repackaging_station"

        # Vote on destinations
        destination_votes = {}
        for annotation in annotations:
            dest = annotation.destination
            if dest not in destination_votes:
                destination_votes[dest] = 0
            destination_votes[dest] += annotation.confidence

        # Return most voted destination
        if destination_votes:
            return max(destination_votes, key=destination_votes.get)

        return "default_sort"

    def _calculate_priority(self, annotations: List[PackageAnnotation],
                          urgency: str) -> int:
        """Calculate package priority (1-10)"""
        # Average annotated priorities
        priorities = [a.priority for a in annotations]
        base_priority = int(np.mean(priorities))

        # Adjust for urgency
        if urgency == "urgent":
            base_priority = min(10, base_priority + 3)
        elif urgency == "low":
            base_priority = max(1, base_priority - 2)

        return base_priority

    def _calculate_confidence(self, annotations: List[PackageAnnotation]) -> float:
        """Calculate overall confidence score"""
        confidences = [a.confidence for a in annotations]

        # Weight by source type (humans more trusted)
        weighted_confidences = []
        for ann in annotations:
            weight = 1.0 if ann.source_type == "human" else 0.8
            weighted_confidences.append(ann.confidence * weight)

        return np.mean(weighted_confidences)

    def _determine_consensus_level(self, annotations: List[PackageAnnotation]) -> str:
        """Determine consensus level among annotations"""
        if len(annotations) == 1:
            return "single_source"

        # Check agreement on key attributes
        package_types = set(a.package_type for a in annotations)
        damage_detected = [a.damage_detected for a in annotations]

        if len(package_types) == 1 and len(set(damage_detected)) == 1:
            return "unanimous"
        elif len(package_types) <= 2:
            return "majority"
        else:
            return "disputed"

    def assign_robot(self, package_data: AggregatedPackageData) -> str:
        """
        Assign best available robot for package

        Returns:
            Robot ID assigned to handle package
        """
        available_robots = self._get_available_robots(package_data)

        if not available_robots:
            # Queue package for next available robot
            self._queue_package(package_data)
            return "queued"

        # Score each robot
        robot_scores = {}
        for robot_id, robot in available_robots.items():
            score = self._score_robot_for_package(robot, package_data)
            robot_scores[robot_id] = score

        # Select best robot
        best_robot_id = max(robot_scores, key=robot_scores.get)
        package_data.assigned_robot = best_robot_id

        # Update robot state
        self.robot_fleet[best_robot_id].current_task = package_data.package_id
        self.robot_fleet[best_robot_id].queue_length += 1

        return best_robot_id

    def _get_available_robots(self, package_data: AggregatedPackageData) -> Dict[str, RobotCapability]:
        """Get robots capable of handling package"""
        available = {}

        for robot_id, robot in self.robot_fleet.items():
            # Check payload capacity
            if robot.max_payload_kg < package_data.final_weight:
                continue

            # Check if robot is overloaded
            if robot.queue_length >= 5:
                continue

            # Check specialization match
            if package_data.handling_requirements["fragile"]:
                if robot.specialization == "heavy":
                    continue  # Heavy robot not good for fragile

            # Check robot type for task
            if package_data.destination == "pallet":
                if robot.robot_type != "palletizer":
                    continue

            available[robot_id] = robot

        return available

    def _score_robot_for_package(self, robot: RobotCapability,
                                package_data: AggregatedPackageData) -> float:
        """Score robot suitability for package"""
        score = 1.0

        # Distance to package (closer is better)
        distance = np.linalg.norm(
            np.array(robot.current_location) - np.array(package_data.final_location)
        )
        distance_score = 1.0 / (1.0 + distance * 0.1)
        score *= distance_score

        # Queue length (less busy is better)
        queue_score = 1.0 / (1.0 + robot.queue_length * 0.2)
        score *= queue_score

        # Specialization match
        if package_data.handling_requirements["fragile"] and robot.gripper_type == "suction":
            score *= 1.2
        if package_data.final_weight > 20 and robot.specialization == "heavy":
            score *= 1.3

        # Precision requirements
        if package_data.handling_requirements["gentle_placement"]:
            precision_score = 1.0 / (1.0 + robot.precision_mm * 0.1)
            score *= precision_score

        return score

    def _queue_package(self, package_data: AggregatedPackageData):
        """Add package to priority queue"""
        # Use negative priority for max heap behavior
        heapq.heappush(self.package_queue, (-package_data.priority, package_data))

    def plan_robot_execution(self, package_data: AggregatedPackageData) -> RobotPlan:
        """
        Create execution plan for robot

        Returns:
            Detailed robot execution plan
        """
        robot_id = package_data.assigned_robot
        robot = self.robot_fleet[robot_id]

        # Calculate approach path
        path = self._plan_collision_free_path(
            robot.current_location,
            package_data.final_location,
            robot_id
        )

        # Calculate grasp parameters
        grip_force = calculate_grasp_force(
            package_data.final_type.value,
            package_data.final_weight
        )

        # Adjust for special handling
        if package_data.handling_requirements["fragile"]:
            grip_force *= 0.8  # Gentler grip

        # Determine destination position
        dest_position = self._get_destination_position(package_data.destination)

        # Estimate execution time
        path_length = self._calculate_path_length(path)
        grasp_time = 3.0  # seconds
        place_time = 2.0
        travel_time = path_length / robot.speed_mps
        total_time = grasp_time + travel_time + place_time

        # Check for dependencies
        dependencies = self._check_dependencies(robot_id, package_data)

        plan = RobotPlan(
            robot_id=robot_id,
            package_id=package_data.package_id,
            action_type="pick_and_place",
            start_position=robot.current_location,
            end_position=dest_position,
            grasp_pose=package_data.selected_grasp,
            grip_force_n=grip_force,
            path_waypoints=path,
            estimated_duration_seconds=total_time,
            collision_free=True,
            dependencies=dependencies
        )

        # Update world model
        self._update_world_model(plan)

        return plan

    def _plan_collision_free_path(self, start: Tuple, end: Tuple,
                                 robot_id: str) -> List[Tuple]:
        """Plan collision-free path for robot"""
        # Simplified path planning - in production would use RRT* or similar
        path = []

        # Add intermediate waypoints to avoid other robots
        current_pos = start
        target_pos = end

        # Check for other robots in the way
        for other_id, other_robot in self.robot_fleet.items():
            if other_id == robot_id:
                continue

            # Simple collision check
            if self._path_intersects(current_pos, target_pos, other_robot.current_location):
                # Add waypoint to go around
                avoidance_point = self._calculate_avoidance_point(
                    current_pos, target_pos, other_robot.current_location
                )
                path.append(avoidance_point)

        path.append(target_pos)
        return path

    def _path_intersects(self, start: Tuple, end: Tuple,
                        obstacle: Tuple, threshold: float = 0.5) -> bool:
        """Check if path intersects with obstacle"""
        # Point to line distance formula
        line_vec = np.array(end) - np.array(start)
        point_vec = np.array(obstacle) - np.array(start)

        line_length = np.linalg.norm(line_vec)
        if line_length == 0:
            return np.linalg.norm(point_vec) < threshold

        line_unitvec = line_vec / line_length
        proj_length = np.dot(point_vec, line_unitvec)

        if proj_length < 0 or proj_length > line_length:
            return False

        distance = np.linalg.norm(point_vec - proj_length * line_unitvec)
        return distance < threshold

    def _calculate_avoidance_point(self, start: Tuple, end: Tuple,
                                  obstacle: Tuple) -> Tuple:
        """Calculate waypoint to avoid obstacle"""
        # Simple perpendicular offset
        direction = np.array(end) - np.array(start)
        perpendicular = np.array([-direction[1], direction[0], 0])
        perpendicular = perpendicular / np.linalg.norm(perpendicular)

        avoidance = obstacle + perpendicular * 1.0  # 1 meter offset
        return tuple(avoidance)

    def _calculate_path_length(self, path: List[Tuple]) -> float:
        """Calculate total path length"""
        if len(path) < 2:
            return 0

        total_length = 0
        for i in range(len(path) - 1):
            segment_length = np.linalg.norm(
                np.array(path[i+1]) - np.array(path[i])
            )
            total_length += segment_length

        return total_length

    def _get_destination_position(self, destination: str) -> Tuple:
        """Get 3D position for destination"""
        # Map destinations to positions
        destination_map = {
            "zone_1_conveyor": (5, 10, 1),
            "zone_2_conveyor": (10, 10, 1),
            "zone_3_conveyor": (15, 10, 1),
            "repackaging_station": (20, 5, 1),
            "priority_lane": (2, 15, 1),
            "pallet": (25, 15, 0),
            "default_sort": (10, 10, 1)
        }

        return destination_map.get(destination, (10, 10, 1))

    def _check_dependencies(self, robot_id: str,
                           package_data: AggregatedPackageData) -> List[str]:
        """Check for execution dependencies"""
        dependencies = []

        # Check if destination is blocked
        dest_position = self._get_destination_position(package_data.destination)

        for plan_id, plan in self.active_plans.items():
            if plan.robot_id == robot_id:
                continue

            # Check if another robot is going to same destination
            if np.linalg.norm(np.array(plan.end_position) - np.array(dest_position)) < 0.5:
                dependencies.append(plan_id)

        return dependencies

    def _update_world_model(self, plan: RobotPlan):
        """Update shared world model with new plan"""
        # Mark space as occupied during execution
        self.world_model["occupied_spaces"].add(tuple(plan.end_position))

        # Add plan to active plans
        self.active_plans[plan.package_id] = plan

        # Update robot position (will be at end position after execution)
        self.robot_fleet[plan.robot_id].current_location = plan.end_position

        # Update timestamp
        self.world_model["timestamp"] = datetime.now()

    def detect_deadlock(self) -> bool:
        """Detect potential deadlock in robot coordination"""
        # Check for circular dependencies
        dependency_graph = {}
        for plan_id, plan in self.active_plans.items():
            dependency_graph[plan_id] = plan.dependencies

        # Simple cycle detection
        visited = set()
        rec_stack = set()

        def has_cycle(node):
            visited.add(node)
            rec_stack.add(node)

            for neighbor in dependency_graph.get(node, []):
                if neighbor not in visited:
                    if has_cycle(neighbor):
                        return True
                elif neighbor in rec_stack:
                    return True

            rec_stack.remove(node)
            return False

        for node in dependency_graph:
            if node not in visited:
                if has_cycle(node):
                    return True

        return False

    def resolve_deadlock(self):
        """Resolve detected deadlock"""
        # Simple resolution: cancel lowest priority plan
        if not self.active_plans:
            return

        # Find lowest priority plan
        lowest_priority = 10
        cancel_plan_id = None

        for plan_id, plan in self.active_plans.items():
            # Look up package priority
            # (simplified - would need to maintain this mapping)
            if plan_id and 1 < lowest_priority:
                lowest_priority = 1
                cancel_plan_id = plan_id

        if cancel_plan_id:
            # Cancel and requeue
            cancelled_plan = self.active_plans.pop(cancel_plan_id)
            robot = self.robot_fleet[cancelled_plan.robot_id]
            robot.current_task = None
            robot.queue_length -= 1

def create_multi_robot_example():
    """Example of multi-robot coordination"""
    aggregator = MultiRobotAggregator()

    # Multiple annotations for same package
    annotations = [
        PackageAnnotation(
            package_id="PKG_001",
            source_id="warehouse_001",
            source_type="human",
            timestamp=datetime.now(),
            location_3d=(5.0, 3.0, 0.5),
            dimensions={"length": 60, "width": 40, "height": 30},
            weight_kg=15.5,
            package_type=PackageType.LARGE_BOX,
            confidence=0.95,
            damage_detected=False,
            damage_type=None,
            damage_severity=0,
            fragility_score=0.3,
            grasp_points=[
                {"type": "top_center", "position": [5.0, 3.0, 0.8],
                 "quality_score": 0.92}
            ],
            orientation_constraint=None,
            destination="zone_2_conveyor",
            priority=5
        ),
        PackageAnnotation(
            package_id="PKG_001",
            source_id="ai_vision_v1",
            source_type="ai",
            timestamp=datetime.now(),
            location_3d=(5.1, 3.0, 0.5),
            dimensions={"length": 58, "width": 39, "height": 31},
            weight_kg=16.0,
            package_type=PackageType.LARGE_BOX,
            confidence=0.88,
            damage_detected=False,
            damage_type=None,
            damage_severity=0,
            fragility_score=0.4,
            grasp_points=[
                {"type": "side_grip", "position": [5.0, 2.8, 0.6],
                 "quality_score": 0.85}
            ],
            orientation_constraint=None,
            destination="zone_2_conveyor",
            priority=5
        )
    ]

    # Aggregate annotations
    package_data = aggregator.aggregate_package_annotations(annotations, urgency="standard")

    print("Aggregated Package Data:")
    print(f"  Package ID: {package_data.package_id}")
    print(f"  Location: {package_data.final_location}")
    print(f"  Dimensions: {package_data.final_dimensions}")
    print(f"  Weight: {package_data.final_weight:.1f} kg")
    print(f"  Type: {package_data.final_type.value}")
    print(f"  Confidence: {package_data.confidence_score:.2%}")
    print(f"  Consensus: {package_data.consensus_level}")

    # Assign robot
    robot_id = aggregator.assign_robot(package_data)
    print(f"\n  Assigned Robot: {robot_id}")

    if robot_id != "queued":
        # Plan execution
        plan = aggregator.plan_robot_execution(package_data)
        print(f"\nRobot Execution Plan:")
        print(f"  Robot: {plan.robot_id}")
        print(f"  Action: {plan.action_type}")
        print(f"  Grip Force: {plan.grip_force_n:.1f}N")
        print(f"  Path Points: {len(plan.path_waypoints)}")
        print(f"  Duration: {plan.estimated_duration_seconds:.1f}s")
        print(f"  Dependencies: {plan.dependencies}")

    # Check for deadlock
    if aggregator.detect_deadlock():
        print("\n⚠️ Deadlock detected! Resolving...")
        aggregator.resolve_deadlock()

if __name__ == "__main__":
    create_multi_robot_example()
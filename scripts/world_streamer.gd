extends Node3D
## Lightweight sector streamer for decorative vegetation.
## Detailed GLB props are kept in the 3x3 area around the player;
## outer sectors use tiny procedural placeholders and distant sectors are freed.

@export var player_path: NodePath = NodePath("../Player")
@export_range(32.0, 256.0, 16.0) var chunk_size := 64.0
@export_range(1, 3, 1) var detailed_radius := 1
@export_range(2, 4, 1) var outer_radius := 2

var _player: Node3D
var _loaded: Dictionary = {}
var _last_center := Vector2i(999999, 999999)

const BUSH_SMALL := "res://assets/imported/nature/k-nature-plant-bush.glb"
const BUSH_LARGE := "res://assets/imported/nature/k-nature-plant-bushlarge.glb"
const PALM := "res://assets/imported/nature/k-nature-tree-palm.glb"

func _ready() -> void:
	_player = get_node_or_null(player_path) as Node3D
	if _player == null:
		push_warning("WorldStreamer: player not found at " + str(player_path))
		set_process(false)
		return
	_refresh(true)

func _process(_delta: float) -> void:
	if not is_instance_valid(_player):
		return
	var center := Vector2i(
			floori(_player.global_position.x / chunk_size),
			floori(_player.global_position.z / chunk_size)
	)
	if center != _last_center:
		_refresh(false)

func _refresh(force: bool) -> void:
	var center := Vector2i(
			floori(_player.global_position.x / chunk_size),
			floori(_player.global_position.z / chunk_size)
	)
	if not force and center == _last_center:
		return
	_last_center = center
	var wanted: Dictionary = {}
	for z in range(-outer_radius, outer_radius + 1):
		for x in range(-outer_radius, outer_radius + 1):
			var coord := center + Vector2i(x, z)
			wanted[coord] = true
			if not _loaded.has(coord):
				_loaded[coord] = _create_sector(coord, max(abs(x), abs(z)) <= detailed_radius)
	for coord in _loaded.keys():
		if not wanted.has(coord):
			var sector: Node3D = _loaded[coord]
			if is_instance_valid(sector):
				sector.queue_free()
			_loaded.erase(coord)

func _create_sector(coord: Vector2i, detailed: bool) -> Node3D:
	var sector := Node3D.new()
	sector.name = "Sector_%d_%d" % [coord.x, coord.y]
	sector.position = Vector3(coord.x * chunk_size, 0.0, coord.y * chunk_size)
	add_child(sector)

	# Each sector owns its terrain mesh. Collision is only enabled for the
	# detailed ring; outer rings are visual-only until they move closer.
	var terrain := MeshInstance3D.new()
	var terrain_mesh := PlaneMesh.new()
	terrain_mesh.size = Vector2(chunk_size, chunk_size)
	terrain.mesh = terrain_mesh
	var terrain_material := StandardMaterial3D.new()
	terrain_material.albedo_color = Color(0.48, 0.38, 0.20)
	terrain_material.roughness = 1.0
	terrain.material_override = terrain_material
	sector.add_child(terrain)
	if detailed:
		var ground_body := StaticBody3D.new()
		var ground_collision := CollisionShape3D.new()
		var ground_shape := BoxShape3D.new()
		ground_shape.size = Vector3(chunk_size, 0.5, chunk_size)
		ground_collision.shape = ground_shape
		ground_collision.position.y = -0.25
		ground_body.add_child(ground_collision)
		sector.add_child(ground_body)

	var rng := RandomNumberGenerator.new()
	rng.seed = abs(hash(coord)) + 1
	if detailed:
		for i in range(3):
			var local := Vector3(rng.randf_range(7.0, chunk_size - 7.0), 0.0, rng.randf_range(7.0, chunk_size - 7.0))
			_spawn_prop(sector, BUSH_SMALL if i != 2 else BUSH_LARGE, local, rng.randf_range(0.8, 1.4))
		var palm_pos := Vector3(rng.randf_range(8.0, chunk_size - 8.0), 0.0, rng.randf_range(8.0, chunk_size - 8.0))
		_spawn_prop(sector, PALM, palm_pos, rng.randf_range(1.0, 1.5))
	else:
		for i in range(2):
			var shrub := MeshInstance3D.new()
			var mesh := SphereMesh.new()
			mesh.radius = 1.1
			mesh.height = 1.6
			shrub.mesh = mesh
			var material := StandardMaterial3D.new()
			material.albedo_color = Color(0.20, 0.30, 0.12)
			material.roughness = 1.0
			shrub.material_override = material
			shrub.position = Vector3(rng.randf_range(6.0, chunk_size - 6.0), 0.8, rng.randf_range(6.0, chunk_size - 6.0))
			sector.add_child(shrub)
	return sector

func _spawn_prop(parent: Node3D, path: String, local_position: Vector3, scale_value: float) -> void:
	if not ResourceLoader.exists(path):
		return
	var packed := load(path) as PackedScene
	if packed == null:
		return
	var instance := packed.instantiate() as Node3D
	if instance == null:
		return
	instance.position = local_position
	instance.scale = Vector3.ONE * scale_value
	parent.add_child(instance)

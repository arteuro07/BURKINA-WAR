extends Node3D

const TERRAIN_SIZE := 180.0

func _ready() -> void:
	_build_lighting()
	_build_ground()
	_build_village()
	# Distant vegetation is managed by WorldStreamer to bound memory use.
	var streamer := Node3D.new()
	streamer.name = "WorldStreamer"
	streamer.set_script(load("res://scripts/world_streamer.gd"))
	add_child(streamer)
	_build_training_range()
	_build_imported_asset_showcase()

func _material(color: Color, roughness: float = 0.95) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	return mat

func _box(parent: Node3D, size: Vector3, pos: Vector3, mat: Material) -> MeshInstance3D:
	var mesh_instance := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	mesh_instance.mesh = mesh
	mesh_instance.position = pos
	mesh_instance.material_override = mat
	parent.add_child(mesh_instance)
	return mesh_instance

func _build_lighting() -> void:
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48.0, -32.0, 0.0)
	sun.light_energy = 1.15
	sun.shadow_enabled = true
	add_child(sun)

func _build_ground() -> void:
	var ground := StaticBody3D.new()
	ground.name = "SavannaGround"
	add_child(ground)

	var mesh_instance := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(TERRAIN_SIZE, TERRAIN_SIZE)
	mesh_instance.mesh = plane
	mesh_instance.material_override = _material(Color(0.48, 0.38, 0.20))
	ground.add_child(mesh_instance)

	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(TERRAIN_SIZE, 0.5, TERRAIN_SIZE)
	collision.shape = shape
	collision.position.y = -0.25
	ground.add_child(collision)

func _build_village() -> void:
	var wall_mat := _material(Color(0.62, 0.37, 0.20))
	var roof_mat := _material(Color(0.25, 0.19, 0.13))
	var hut_positions := [
		Vector3(12, 0, -9), Vector3(19, 0, -5),
		Vector3(14, 0, 1), Vector3(24, 0, 5),
		Vector3(-13, 0, -12), Vector3(-20, 0, -5)
	]
	for p in hut_positions:
		var hut := Node3D.new()
		hut.position = p
		add_child(hut)
		_box(hut, Vector3(5.0, 2.7, 4.5), Vector3(0, 1.35, 0), wall_mat)
		_box(hut, Vector3(5.5, 0.35, 5.0), Vector3(0, 2.9, 0), roof_mat)

func _build_landmarks() -> void:
	var tree_mat := _material(Color(0.19, 0.29, 0.12))
	var trunk_mat := _material(Color(0.28, 0.18, 0.10))
	for i in range(24):
		var angle := float(i) * TAU / 24.0
		var radius := 34.0 + float(i % 3) * 4.0
		var x := cos(angle) * radius
		var z := sin(angle) * radius
		var tree := Node3D.new()
		tree.position = Vector3(x, 0, z)
		add_child(tree)
		_box(tree, Vector3(0.7, 3.0, 0.7), Vector3(0, 1.5, 0), trunk_mat)
		_box(tree, Vector3(3.2, 3.2, 3.2), Vector3(0, 3.5, 0), tree_mat)

func _spawn_glb(path: String, position: Vector3, scale_value: float = 1.0, yaw_degrees: float = 0.0) -> Node3D:
	if not ResourceLoader.exists(path):
		push_warning("BURKINA WAR asset missing: " + path)
		return null
	var packed := load(path) as PackedScene
	if packed == null:
		push_warning("BURKINA WAR asset is not a PackedScene: " + path)
		return null
	var instance := packed.instantiate()
	if not instance is Node3D:
		push_warning("BURKINA WAR asset root is not Node3D: " + path)
		instance.queue_free()
		return null
	instance.position = position
	instance.scale = Vector3.ONE * scale_value
	instance.rotation.y = deg_to_rad(yaw_degrees)
	instance.name = path.get_file().get_basename().replace("-", "_")
	add_child(instance)
	return instance

func _build_imported_asset_showcase() -> void:
	# First visual integration pass. These are lightweight CC0 GLB scenes.
	# Imported models are visual-only for now; gameplay collision/animation comes next.
	_spawn_glb("res://assets/imported/characters/q-toonshooter-character-soldier.glb", Vector3(5.0, 0.0, -13.0), 1.0, 180.0)
	_spawn_glb("res://assets/imported/vehicles/k-car-truck.glb", Vector3(31.0, 0.0, 12.0), 1.4, -90.0)
	_spawn_glb("res://assets/imported/nature/k-nature-tree-palm.glb", Vector3(-28.0, 0.0, 12.0), 1.6)
	_spawn_glb("res://assets/imported/nature/k-nature-plant-bush.glb", Vector3(-24.0, 0.0, 8.0), 1.8)
	_spawn_glb("res://assets/imported/nature/k-nature-plant-bushlarge.glb", Vector3(-20.0, 0.0, 14.0), 1.5)
	_spawn_glb("res://assets/imported/weapons/k-weapon-shotgun.glb", Vector3(3.0, 0.15, -7.0), 0.8)
	_spawn_glb("res://assets/imported/weapons/q-guns50-sniperrifle-1.glb", Vector3(5.0, 0.15, -7.0), 0.8)
	_spawn_glb("res://assets/imported/weapons/k-weapon-ammo-machinegun.glb", Vector3(7.0, 0.15, -7.0), 0.8)

func _build_training_range() -> void:
	var target_mat := _material(Color(0.78, 0.16, 0.10), 0.65)
	var base_mat := _material(Color(0.20, 0.19, 0.16))
	var target_positions := [
		Vector3(-8.0, 0.0, -22.0),
		Vector3(0.0, 0.0, -26.0),
		Vector3(8.0, 0.0, -22.0)
	]
	for i in range(target_positions.size()):
		var target := StaticBody3D.new()
		target.set_script(load("res://scripts/training_target.gd"))
		target.name = "Cible_%02d" % (i + 1)
		target.position = target_positions[i]
		target.add_to_group("training_target")
		add_child(target)

		var base := MeshInstance3D.new()
		var base_mesh := BoxMesh.new()
		base_mesh.size = Vector3(1.1, 0.25, 0.8)
		base.mesh = base_mesh
		base.position.y = 0.125
		base.material_override = base_mat
		target.add_child(base)

		var plate := MeshInstance3D.new()
		var plate_mesh := CylinderMesh.new()
		plate_mesh.top_radius = 0.62
		plate_mesh.bottom_radius = 0.62
		plate_mesh.height = 0.16
		plate.name = "Plate"
		plate.mesh = plate_mesh
		plate.position = Vector3(0.0, 1.25, 0.0)
		plate.rotation_degrees.x = 90.0
		plate.material_override = target_mat
		target.add_child(plate)

		var collision := CollisionShape3D.new()
		var shape := BoxShape3D.new()
		shape.size = Vector3(1.25, 1.5, 0.45)
		collision.shape = shape
		collision.position.y = 1.0
		target.add_child(collision)

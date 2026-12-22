extends Node3D

const TERRAIN_SIZE := 180.0

func _ready() -> void:
	_build_lighting()
	_build_ground()
	_build_village()
	_build_landmarks()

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

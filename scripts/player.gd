extends CharacterBody3D

signal shot_feedback(hit: bool, target_name: String)

@export var move_speed := 6.0
@export var sprint_speed := 9.0
@export var jump_velocity := 5.2
@export var mouse_sensitivity := 0.0025
@export var camera_distance := 5.2

var gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity")
var camera_yaw := 0.0
var camera_pitch := -0.22
var camera_pivot: Node3D
var spring_arm: SpringArm3D
var camera: Camera3D
var mobile_input := Vector2.ZERO
var mobile_sprinting := false
var aiming := false
var body_visual: Node3D
var body_base_y := 0.0
var walk_phase := 0.0

func _ready() -> void:
	_build_character()
	_build_camera()
	_setup_input()
	if not OS.has_feature("android"):
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _build_character() -> void:
	var soldier_scene := load("res://assets/imported/characters/q-toonshooter-character-soldier.glb") as PackedScene
	if soldier_scene != null:
		body_visual = soldier_scene.instantiate() as Node3D
		if body_visual != null:
			body_visual.name = "SoldierVisual"
			body_visual.scale = Vector3.ONE * 0.9
			body_base_y = 0.0
			add_child(body_visual)

	if body_visual == null:
		var capsule := CapsuleMesh.new()
		capsule.radius = 0.42
		capsule.height = 1.8
		var fallback := MeshInstance3D.new()
		fallback.mesh = capsule
		var body_mat := StandardMaterial3D.new()
		body_mat.albedo_color = Color(0.20, 0.29, 0.22)
		body_mat.roughness = 0.9
		fallback.material_override = body_mat
		body_visual = fallback
		body_base_y = 0.9
		add_child(body_visual)

	var collision := CollisionShape3D.new()
	var shape := CapsuleShape3D.new()
	shape.radius = 0.42
	shape.height = 1.8
	collision.shape = shape
	collision.position.y = 0.9
	add_child(collision)

func _build_camera() -> void:
	camera_pivot = Node3D.new()
	camera_pivot.position = Vector3(0, 1.55, 0)
	add_child(camera_pivot)

	spring_arm = SpringArm3D.new()
	spring_arm.spring_length = camera_distance
	spring_arm.margin = 0.2
	camera_pivot.add_child(spring_arm)

	camera = Camera3D.new()
	camera.current = true
	camera.position = Vector3.ZERO
	spring_arm.add_child(camera)
	camera_pivot.rotation.x = camera_pitch

func _setup_input() -> void:
	_add_key_action("move_forward", [KEY_W, KEY_Z, KEY_UP])
	_add_key_action("move_back", [KEY_S, KEY_DOWN])
	_add_key_action("move_left", [KEY_A, KEY_Q, KEY_LEFT])
	_add_key_action("move_right", [KEY_D, KEY_RIGHT])
	_add_key_action("sprint", [KEY_SHIFT])
	_add_key_action("jump", [KEY_SPACE])

func _add_key_action(action: String, keys: Array) -> void:
	if not InputMap.has_action(action):
		InputMap.add_action(action)
	for keycode in keys:
		var event := InputEventKey.new()
		event.physical_keycode = keycode
		if not InputMap.action_has_event(action, event):
			InputMap.action_add_event(action, event)

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		_rotate_camera(event.relative)
	elif event is InputEventScreenDrag:
		_rotate_camera(event.relative)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		_fire_test_ray()
	elif event is InputEventKey and event.keycode == KEY_ESCAPE and event.pressed:
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE

func _rotate_camera(delta: Vector2) -> void:
	camera_yaw -= delta.x * mouse_sensitivity
	camera_pitch = clamp(camera_pitch - delta.y * mouse_sensitivity, -0.85, 0.25)
	camera_pivot.rotation = Vector3(camera_pitch, camera_yaw, 0)

func set_mobile_action(action: String, pressed: bool) -> void:
	match action:
		"move_forward":
			mobile_input.y = -1.0 if pressed else (0.0 if mobile_input.y < 0.0 else mobile_input.y)
		"move_back":
			mobile_input.y = 1.0 if pressed else (0.0 if mobile_input.y > 0.0 else mobile_input.y)
		"move_left":
			mobile_input.x = -1.0 if pressed else (0.0 if mobile_input.x < 0.0 else mobile_input.x)
		"move_right":
			mobile_input.x = 1.0 if pressed else (0.0 if mobile_input.x > 0.0 else mobile_input.x)
		"sprint":
			mobile_sprinting = pressed
		"jump":
			if pressed and is_on_floor():
				velocity.y = jump_velocity

func set_aiming(value: bool) -> void:
	aiming = value
	spring_arm.spring_length = 3.1 if aiming else camera_distance
	camera_pivot.position.x = 0.55 if aiming else 0.0

func mobile_fire() -> void:
	_fire_test_ray()

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= gravity * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = jump_velocity

	var input_vector := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	if mobile_input.length_squared() > 0.0:
		input_vector = mobile_input.normalized()
	var move_basis := Basis(Vector3.UP, camera_yaw)
	var direction := (move_basis * Vector3(input_vector.x, 0, input_vector.y)).normalized()
	var speed := sprint_speed if (Input.is_action_pressed("sprint") or mobile_sprinting) and not aiming else (move_speed * 0.72 if aiming else move_speed)
	if direction:
		velocity.x = direction.x * speed
		velocity.z = direction.z * speed
	else:
		velocity.x = move_toward(velocity.x, 0.0, move_speed * 7.0 * delta)
		velocity.z = move_toward(velocity.z, 0.0, move_speed * 7.0 * delta)
	move_and_slide()
	_update_procedural_motion(delta, direction)

func _fire_test_ray() -> void:
	var from := camera.global_position
	var to := from - camera.global_transform.basis.z * 100.0
	var query := PhysicsRayQueryParameters3D.create(from, to)
	query.exclude = [get_rid()]
	var hit := get_world_3d().direct_space_state.intersect_ray(query)
	if not hit.is_empty():
		var collider: Object = hit.get("collider")
		if collider is Node and collider.is_in_group("training_target"):
			var target_node := collider as Node
			var target_name := target_node.name
			if target_node.has_method("register_hit") and target_node.register_hit():
				shot_feedback.emit(true, target_name)
				print("BURKINA WAR | cible touchée : ", target_name)
			else:
				shot_feedback.emit(false, "")
				print("BURKINA WAR | cible déjà neutralisée")
		else:
			shot_feedback.emit(false, "")
			print("BURKINA WAR | impact sur le décor")
	else:
		shot_feedback.emit(false, "")
		print("BURKINA WAR | tir manqué")

func _update_procedural_motion(delta: float, direction: Vector3) -> void:
	var horizontal_speed := Vector2(velocity.x, velocity.z).length()
	var moving := horizontal_speed > 0.15 and is_on_floor()
	if moving:
		var pace := 13.0 if horizontal_speed > move_speed * 1.15 else 9.0
		walk_phase += delta * pace
		body_visual.position.y = body_base_y + absf(sin(walk_phase)) * 0.07
		body_visual.rotation.z = sin(walk_phase * 0.5) * 0.035
		body_visual.rotation.y = atan2(direction.x, direction.z)
	else:
		walk_phase = move_toward(walk_phase, 0.0, delta * 5.0)
		body_visual.position.y = move_toward(body_visual.position.y, body_base_y, delta * 0.5)
		body_visual.rotation.z = lerp_angle(body_visual.rotation.z, 0.0, delta * 5.0)

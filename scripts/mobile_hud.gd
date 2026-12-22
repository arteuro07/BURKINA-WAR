extends CanvasLayer

@export var player_path: NodePath = NodePath("../Player")
var player: CharacterBody3D
var aiming := false
var hits := 0
var shots := 0
var status_label: Label

func _ready() -> void:
	player = get_node_or_null(player_path)
	_build_controls()
	if player != null and player.has_signal("shot_feedback"):
		player.shot_feedback.connect(_on_shot_feedback)

func _button(label: String, pos: Vector2, size: Vector2) -> Button:
	var b := Button.new()
	b.text = label
	b.position = pos
	b.size = size
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", 22)
	b.add_theme_color_override("font_color", Color.WHITE)
	b.add_theme_color_override("font_pressed_color", Color(1.0, 0.82, 0.35))
	b.add_theme_stylebox_override("normal", _style(Color(0.08, 0.12, 0.10, 0.72)))
	b.add_theme_stylebox_override("pressed", _style(Color(0.25, 0.35, 0.18, 0.9)))
	add_child(b)
	return b

func _style(color: Color) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = color
	s.border_color = Color(0.78, 0.68, 0.35, 0.85)
	s.set_border_width_all(2)
	s.set_corner_radius_all(14)
	return s

func _build_controls() -> void:
	var viewport_size := get_viewport().get_visible_rect().size
	var scale_factor := clamp(viewport_size.y / 720.0, 0.72, 1.25)
	var unit := 64.0 * scale_factor
	var gap := 8.0 * scale_factor

	var forward := _button("▲", Vector2(24 + unit + gap, viewport_size.y - unit * 2.5 - gap * 2), Vector2(unit, unit))
	var back := _button("▼", Vector2(24 + unit + gap, viewport_size.y - unit - 24), Vector2(unit, unit))
	var left := _button("◀", Vector2(24, viewport_size.y - unit - 24), Vector2(unit, unit))
	var right := _button("▶", Vector2(24 + (unit + gap) * 2, viewport_size.y - unit - 24), Vector2(unit, unit))

	_bind_hold(forward, "move_forward")
	_bind_hold(back, "move_back")
	_bind_hold(left, "move_left")
	_bind_hold(right, "move_right")

	var jump := _button("SAUT", Vector2(viewport_size.x - unit * 3.2, viewport_size.y - unit - 24), Vector2(unit * 1.25, unit))
	var sprint := _button("COURSE", Vector2(viewport_size.x - unit * 2.0 - 20, viewport_size.y - unit * 2.25 - 32), Vector2(unit * 1.45, unit * 0.8))
	var aim := _button("VISÉE", Vector2(viewport_size.x - unit * 3.2, viewport_size.y - unit * 2.15 - 32), Vector2(unit * 1.35, unit * 0.8))
	var fire := _button("TIR", Vector2(viewport_size.x - unit * 1.65 - 20, viewport_size.y - unit - 24), Vector2(unit * 1.25, unit))
	jump.button_down.connect(_set_action.bind("jump", true))
	sprint.button_down.connect(_set_action.bind("sprint", true))
	sprint.button_up.connect(_set_action.bind("sprint", false))
	fire.button_down.connect(_fire)
	aim.button_down.connect(_toggle_aim)
	status_label = Label.new()
	status_label.text = "TIRS 0  |  TOUCHES 0"
	status_label.position = Vector2(18, 18)
	status_label.add_theme_font_size_override("font_size", 17)
	status_label.add_theme_color_override("font_color", Color(1.0, 0.88, 0.55))
	status_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(status_label)

	var reticle := Label.new()
	reticle.text = "+"
	reticle.add_theme_font_size_override("font_size", 28)
	reticle.add_theme_color_override("font_color", Color(1.0, 0.88, 0.55, 0.95))
	reticle.position = viewport_size * 0.5 - Vector2(8, 18)
	reticle.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(reticle)

func _bind_hold(button: Button, action: String) -> void:
	button.button_down.connect(_set_action.bind(action, true))
	button.button_up.connect(_set_action.bind(action, false))

func _set_action(action: String, pressed: bool) -> void:
	if player == null:
		return
	if action == "jump" and pressed:
		player.set_mobile_action(action, true)
	else:
		player.set_mobile_action(action, pressed)

func _fire() -> void:
	if player != null:
		player.mobile_fire()

func _toggle_aim() -> void:
	if player == null:
		return
	aiming = not aiming
	player.set_aiming(aiming)

func _on_shot_feedback(hit: bool, target_name: String) -> void:
	shots += 1
	if hit:
		hits += 1
	status_label.text = "TIRS %d  |  TOUCHES %d" % [shots, hits]

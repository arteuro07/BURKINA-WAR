extends StaticBody3D

signal target_hit(target_name: String)

@export var respawn_delay := 2.5
var available := true
var plate: MeshInstance3D
var collision: CollisionShape3D
var plate_material: StandardMaterial3D

func _ready() -> void:
	plate = get_node_or_null("Plate") as MeshInstance3D
	collision = get_node_or_null("CollisionShape3D") as CollisionShape3D
	if plate != null and plate.material_override is StandardMaterial3D:
		plate_material = (plate.material_override as StandardMaterial3D).duplicate() as StandardMaterial3D
		plate.material_override = plate_material

func register_hit() -> bool:
	if not available:
		return false
	available = false
	if plate_material != null:
		plate_material.albedo_color = Color(0.18, 0.85, 0.38)
	if collision != null:
		collision.set_deferred("disabled", true)
	if plate != null:
		plate.visible = false
	target_hit.emit(name)
	_respawn_after_delay()
	return true

func _respawn_after_delay() -> void:
	await get_tree().create_timer(respawn_delay).timeout
	if not is_inside_tree():
		return
	if plate_material != null:
		plate_material.albedo_color = Color(0.78, 0.16, 0.10)
	if plate != null:
		plate.visible = true
	if collision != null:
		collision.set_deferred("disabled", false)
	available = true

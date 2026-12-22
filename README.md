# BURKINA WAR – OPEN WORLD

Prototype 0.1 — jeu 3D d'action fictif en monde ouvert, inspiré des paysages du Burkina Faso.

## Technologie
- Godot 4, rendu **Compatibility** pour viser les appareils Android modestes.
- Projet 3D avec caméra à la troisième personne.
- Streaming de zones, LOD et optimisation mémoire prévus dans les étapes suivantes.
- GitHub Actions sera utilisé pour automatiser les vérifications et les exports Android.

## Lancer le prototype
Ouvrir le dossier du dépôt dans Godot 4.3 ou une version 4.x compatible, puis lancer la scène principale : `res://scenes/main.tscn`.

## Commandes provisoires
- ZQSD / WASD ou flèches : déplacement.
- Espace : saut.
- Souris : rotation de la caméra.
- Clic gauche : tir fictif de test (retour visuel dans la console).

Les commandes tactiles Android et les contrôles de tir complets seront ajoutés dans une prochaine étape.

## Cible de performance
La cible initiale est un appareil Android avec 4 Go de RAM. Les budgets mémoire et FPS seront mesurés sur appareil réel avant d'être considérés comme validés.

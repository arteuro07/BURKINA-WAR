# Catalogue d'assets gratuits — BURKINA WAR

Ce catalogue recense des sources candidates pour le prototype Godot 4. Les licences doivent être vérifiées sur la fiche de chaque asset avant intégration et avant toute distribution du jeu.

## Sources prioritaires

| Besoin | Bibliothèque | Formats / intérêt | Licence / précaution |
|---|---|---|---|
| Armes, soldats, véhicules, bâtiments, végétation et accessoires | [Shooter Asset Library](https://touhid-hz.github.io/shooter-asset-library/) — [dépôt GitHub](https://github.com/Touhid-HZ/shooter-asset-library) | Plus de 3 300 modèles annoncés, GLB/glTF, previews | Le dépôt annonce CC0. Vérifier la licence et les fichiers du modèle retenu. |
| Véhicules militaires, hélicoptères, chars, équipements, tentes, barrières, accessoires | [Military FREE — ITHappy](https://assetstore.unity.com/packages/3d/environments/military-free-low-poly-3d-models-pack-260358) | Pack annoncé avec formats GLB, FBX, OBJ et autres; faible nombre de polygones | Gratuit, mais EULA Unity Asset Store : vérifier les droits d'utilisation hors Unity et de redistribution. |
| Personnages et accessoires stylisés | [Godot Asset Library — KayKit Skeletons](https://godotengine.org/asset-library/asset/2566) | Personnages riggés, animations et accessoires | CC0 selon la fiche. Style fantasy, à utiliser surtout pour tester le pipeline d'animation. |
| Animations de locomotion et combat | [Godot Asset Store — RPG Animations GLB FREE](https://store.godotengine.org/asset/explosive-llc/rpg-character-animations-pack-free/) | 64 animations, prévu pour AnimationTree Godot 4 | MIT selon la fiche; indiqué comme expérimental/instable. Vérifier le retargeting. |
| Animations tactiques | [Ultimate Animation Library — Free Demo](https://store.godotengine.org/asset/fabbio-mendoza/ultimate-animation-library/) | 20 animations, dont course tactique, visée, rechargement et lancer | Licence personnalisée : usage commercial du jeu fini autorisé, redistribution autonome des fichiers interdite. |
| Modèles militaires low-poly | [Mint — Military low-poly](https://mint.gg/free-3d-models/collection/military/low-poly) | GLB pour Godot/Blender; modèles à faible coût géométrique | CC0 annoncé sur la collection; contrôler chaque fiche et le nombre de triangles. |
| Véhicules militaires | [Mint — Military vehicles](https://mint.gg/free-3d-models/collection/military-vehicles/low-poly) | Camions, véhicules et aéronefs en GLB | CC0 annoncé; vérifier les dimensions, textures et triangles de chaque modèle. |
| Personnages, armes, véhicules et accessoires variés | [Mint — Military & tactical](https://mint.gg/free-3d-models/collection/military-and-tactical-assets) | Collection GLB, plusieurs styles | CC0 annoncé sur la collection; vérifier chaque modèle. |

## Environnements généraux à compléter

- [Godot Asset Library](https://godotengine.org/asset-library/): addons, scènes et ressources pour Godot. Les ressources sont gratuites, mais les licences varient.
- [Poly Haven](https://polyhaven.com/): textures, matériaux et HDRI CC0; utile pour sols, murs, rochers et éclairage.
- [Kenney](https://kenney.nl/assets): packs de prototypes et éléments de jeu; vérifier le pack et son style avant intégration.
- [OpenGameArt](https://opengameart.org/): sons, textures, modèles et animations; licences variables selon l'auteur.

## Règles d'intégration mobile

1. Préférer GLB/glTF et les textures intégrées ou regroupées.
2. Privilégier low-poly, atlas de textures et matériaux partagés.
3. Garder les textures courantes en 512 ou 1024 px; réserver les résolutions supérieures aux éléments proches de la caméra.
4. Créer des niveaux de détail (LOD) et des collisions simplifiées.
5. Ne charger que les modèles du secteur actif; libérer les ressources des secteurs éloignés.
6. Réduire les animations simultanées et la densité d'objets sur Android 4 Go RAM.
7. Conserver pour chaque asset sa source, sa licence et son attribution éventuelle dans un manifeste.

## Priorité d'intégration

- **P0 — prototype visuel :** armes génériques, un personnage riggé, animations de marche/course/visée, camion, végétation sahélienne, maisons et accessoires de village.
- **P1 — monde jouable :** variantes d'uniformes, véhicules civils, bâtiments modulaires, sons d'ambiance, animations supplémentaires.
- **P2 — finition :** modèles plus détaillés, effets, accessoires et variantes visuelles.

Aucun modèle n'est considéré comme intégré au jeu tant qu'il n'a pas été téléchargé, contrôlé, optimisé et testé dans le projet Godot.

# BURKINA WAR — audit et feuille de route des assets réalistes

Date de vérification : 2026-12-22

## Objectif visuel
Remplacer progressivement les primitives et assets cartoon par des modèles réalistes ou semi-réalistes PBR, cohérents entre eux. La priorité est donnée aux personnages militaires, aux animations humanoïdes, aux armes, aux véhicules, à la faune ouest-africaine et aux bâtiments sahéliens. Le budget cible reste mobile : modèles GLB/ glTF, textures raisonnables, LOD, collisions séparées et chargement par secteurs.

## Sources candidates vérifiées

| Domaine | Asset / source | Format et caractéristiques annoncées | Licence annoncée | Décision |
|---|---|---|---|---|
| Soldats | Vinish.Dev — Infantry Soldier | GLB, 17 460 triangles, 1,5 MB, rig humanoïde (Hips, Spine, Chest, UpperArm, LowerArm, Hand, jambes), Idle/Walk/Run | CC BY 4.0 | Candidat ennemi/allié; conserver attribution |
| Soldats | Vinish.Dev — Desert Soldier | GLB, 15 992 triangles, 1,2 MB, rig humanoïde, Idle/Walk/Run | CC BY 4.0 | Candidat pour variantes sahéliennes; vérifier visuellement le chapeau et l'équipement |
| Personnage principal | CodeLove — Male Soldier 01 | GLB, 15 387 triangles, 80 os, 10 textures WebP 1024, 1,9 MB | MIT | Déjà chargé dans la preview; garder comme base provisoire, mais valider animations/prise en main |
| Personnages alternatifs | CodeLove — Male Soldier 02/03 | GLB 1,1/1,7 MB, 8 231/15 517 triangles, 80 os | MIT | Variantes possibles après test d'apparence |
| Armes | 3DAssets.dev — Battle rifle | GLB 537 KB, 11 324 triangles, dimensions réelles, clips stock/magazine | CC0 1.0 | Candidat pour remplacer le fusil procédural; vérifier silhouette et attache |
| Véhicules | Mint — Army Cargo Truck | GLB 2 MB, 19 680 triangles | CC0 1.0 | Candidat camion militaire; intégrer après optimisation et contrôle runtime |
| Véhicules | tevy.dev — Tracked Infantry Fighting Vehicle | GLB LOD0/1/2, 54 416/17 942/5 191 triangles, pièces mobiles | CC0 1.0 | Candidat blindé; utiliser LOD2 à distance |
| Faune animée | Vinish.Dev — Wildlife | 10 modèles GLB; lion, éléphant, girafe, zèbre, rhinocéros, hippopotame, chameau, renard, chien, chat; Idle/Walk/Run | CC BY 4.0 | Candidat pour faune; vérifier pertinence géographique et attribution |
| Faune animée alternative | Vinish.Dev — Premium Wild Animals | zèbre, girafe, sanglier, rhinocéros, crocodile, etc.; 14 animations annoncées | CC BY 4.0 | Réserver aux espèces pertinentes; coût triangles élevé |
| Faune statique | 3DAssets.dev — African Savanna Animals | 39 GLB, 9,2 MB, 230 008 triangles cumulés, dimensions réelles | CC0 1.0 | Décor/faune statique seulement : les modèles inspectés n'ont pas de rig ni d'animations |
| Environnements | Shooter Asset Library | 3 309 GLB, dont bâtiments/nature/véhicules/armes | Dépôt amont annonce CC0 | Ne pas considérer uniforme : auditer chaque asset et écarter les modèles cartoon/monstres |

## Liens de provenance
- https://vinish.dev/free-3d-models/soldiers
- https://vinish.dev/free-3d-models/wildlife
- https://models.codelove.in/models/military-male-01/
- https://models.codelove.in/models/military-male-02/
- https://models.codelove.in/models/military-male-03/
- https://3dassets.dev/assets/fps-weapon-set-and-firing-range-battle-rifle-5ba2a611
- https://cdn.3dassets.dev/assets/19437/v1/model.glb
- https://mint.gg/free-3d-models/army-cargo-truck
- https://tevy.dev/models/tracked-infantry-fighting-vehicle
- https://vinish.dev/free-3d-models/wildlife
- https://3dassets.dev/packs/savanna-wildlife
- https://github.com/Touhid-HZ/shooter-asset-library

## Règles d'intégration
1. Ne pas remplacer une catégorie entière sans avoir vérifié les fichiers GLB réellement téléchargés et leur rendu dans Three.js et Godot.
2. Toute animation doit être testée clip par clip : pose neutre, Idle, Walk, Run, Sprint, Crouch, Aim, Fire, Reload, Hit, Death. Les clips absents doivent être créés/retargetés; ne jamais afficher « animations complètes » sur la seule base d'un squelette.
3. Les armes doivent être montées sur des bones de main/poignet après inspection de leurs noms et axes; aucun doublon d'arme ne doit subsister.
4. Les ennemis doivent utiliser des rigs humanoïdes cohérents, des clips Idle/Walk/Run et des états Hit/Death contrôlés. Ne pas utiliser de monstres comme ennemis militaires.
5. Les animaux doivent utiliser des modèles adaptés aux espèces réellement présentes dans la zone sahélienne; pas d'éléphant/girafe dans chaque village. Les modèles statiques ne doivent pas être présentés comme animés.
6. Budget : joueur 15–25k triangles max; PNJ proches 8–18k; faune proche 8–20k; véhicules 15–55k avec LOD; props répétés très légers. Textures 512–1024 px pour acteurs mobiles, 1K–2K seulement pour héros proches.
7. Conserver la licence avec chaque asset et publier un fichier d'attribution pour les licences CC BY.

## État technique de la preview
- Reticule tactique dynamique ajouté : écartement selon visée, mouvement et recul; changement de couleur lorsque le raycast détecte un ennemi.
- Les cibles primitives sont remplacées à l'affichage par des clones du soldat riggé dès que le GLB joueur est chargé; animations Idle/Walk sélectionnées parmi les clips réellement disponibles.
- La détection de tir inclut désormais les meshes des soldats ennemis clonés.
- Ce mécanisme est une première étape de validation visuelle; il ne constitue pas encore un système complet d'animation de combat ni une attache d'arme aux mains.
- Les animaux, armes procédurales, bâtiments et végétation de la preview restent à remplacer par lots validés.


## Attribution intégrée à la preview
- Infantry Soldier — vinish.dev, https://vinish.dev/free-3d-models/soldiers — CC BY 4.0. Modèle utilisé comme personnage joueur et base des clones ennemis dans la preview; adaptation d'échelle et intégration Three.js.

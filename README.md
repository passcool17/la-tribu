# LA TRIBU : contre le tramway du maire

Tower defense satirique en pixel art 16 bits, dans le navigateur, en français québécois.

Le Maire Tramway (personnage fictif) veut poser ses rails jusqu'à l'hôtel de ville. Tu places les citoyens de La Tribu le long de la rue pour arrêter le chantier.

**Satire fictive : tous les personnages sont inventés.**

## Jouer
Ouvre `index.html` (ou la page GitHub Pages). Souris, toucher (mobile, en paysage), clavier ou manette.

- Touche un emplacement « + » pour recruter un citoyen; touche un citoyen pour l'améliorer ou le vendre.
- Clavier : ←→ emplacement · ↑↓ choix · Entrée valider · 1-5 recruter · U améliorer · V vendre · Q E R pouvoirs (ou 7 8 9) · N vague · F vitesse · P pause · M muet
- Manette : croix = emplacements/choix · A valider · B annuler · X vague · Y vitesse · LB/RB/LT pouvoirs · Start pause

## Modes
- **Difficulté** (au choix des quartiers) : Facile (très indulgent), Normal, Difficile. Étoiles gardées par mode.
- **Campagne** : 3 quartiers, puis 3 quartiers bonus (Limoilou, Charlesbourg, Les ponts) après Vieux-Québec.
- **Survie** : vagues sans fin sur n'importe quel quartier débloqué, boss toutes les 10 vagues.
- **Records** : les 10 meilleurs pointages, gardés dans le navigateur (localStorage).

## Pouvoirs
| Pouvoir | Effet | Recharge |
|---|---|---|
| Grosse tempête (Q) | tout le chantier ralentit de 60 % pendant 5 s | 55 s |
| Référendum (E) | tout s'arrête 3 s, même l'arrivée des renforts | 70 s |
| Nid-de-poule (R) | trou dans la rue (on choisit où) : dégâts et ralenti 8 s | 32 s |

## Les citoyens (tours)
| Citoyen | Effet |
|---|---|
| Le Contribuable (calculatrice) | tirs rapides |
| La Pétitionnaire | découragement : dégâts continus sur plusieurs cibles |
| La Déneigeuse | vague de neige : ralentit et repousse |
| Le Bouchon de circulation | des autos bloquent la rue (le tram les écrase) |
| Le Commerçant de Saint-Roch | tourtières (dégâts de zone) + appuis à chaque vague |

## Le chantier (ennemis)
Ouvriers, consultants (la facture monte tant qu'ils sont là), lobbyistes (font accélérer leurs voisins), foreuses (passent sous terre, intouchables un moment), fonctionnaires (« APPROUVÉ ! » soigne les voisins), poseurs de rails, bétonnières blindées, la Poseuse de rails (mini-boss) et le Maire Tramway sur son tram (boss final).

## Quartiers
1. Sainte-Foy (automne, 2 rues) · 2. Saint-Roch / boulevard René-Lévesque (soir) · 3. Vieux-Québec en hiver, jusqu'à l'hôtel de ville.
Bonus : 4. Limoilou (ruelles vertes, triplex) · 5. Charlesbourg (Trait-Carré, bungalows) · 6. Les ponts (Pont de Québec, boss final). Les quartiers bonus ont deux rues : le placement compte.

## Technique
- `game.js` : moteur, interface, écrans · `maps.js` : tracés, emplacements, vagues et rendu des cartes · `sprites.js` : pixel art dessiné par le code (ombrage + contour automatiques)
- `audio.js`, `music.js` : moteur sonore repris de True North Dragons
- `tribu-music.js` : musique originale de La Tribu (chiptune Web Audio, aucun fichier son) : un thème par quartier (reel à l'accordéon à Sainte-Foy, funk du soir à Saint-Roch, clochettes d'hiver dans le Vieux-Québec, été sautillant à Limoilou, flûte de printemps à Charlesbourg, finale épique sur les ponts), thème du boss, Survie, titre, choix des quartiers et jingles ; plus les nouveaux effets (tempête, référendum, nid-de-poule, foreuse, klaxon de chantier, record…)
- PWA : `manifest.webmanifest`
- Tests : `node tools/bot.js [url] [cartes] [essais]` (env `DIFF=0|1|2`, `SURV=1`, `POW=0`), `tools/allbot.sh` (3 difficultés en parallèle), `node tools/features.js` (captures des nouveautés) et `node tools/ui.js [url]` (clics, toucher, clavier), `node tools/fenetres.js avant|apres [scènes]` (fenêtres en jeu, bureau + Pixel 7), `node tools/lisib.js avant|apres [scènes]` (captures de lisibilité bureau 1280x720 + Pixel 7 paysage, env `URL=` pour une autre version), `node tools/music.js [dossier]` (rendu hors ligne de chaque chanson + effets, écrit des .wav si un dossier est donné). Captures dans `shots/`.

## Graphismes et crédits
- Sprites dessinés par le code en résolution double (`sprites.js`) : ombrage 4 tons, contour automatique, animations repos/attaque, niveaux visibles (foulard, épinglette, socle, drapeau).
- Cartes rendues une fois en cache (`maps.js`) : Sainte-Foy en automne, Saint-Roch le soir (lampadaires et fenêtres allumés), Vieux-Québec en hiver (remparts, hôtel de ville, château).
- Fonds du titre et de la BD (`assets/titlebg.jpg`, `assets/intro1.jpg`) repris de True North Dragons (même auteur).
- Polices sous licence SIL OFL 1.1 : Jersey 10 (The Soft Type Project Authors) et Press Start 2P (The Press Start 2P Project Authors), voir `assets/fonts/OFL-*.txt`.
- `node tools/scenes.js <préfixe>` : captures déterministes (titre, 3 cartes, boss) pour comparer avant/après.
- Lisibilité : le canevas est dessiné à la résolution réelle de l'écran (taille affichée × densité de pixels) ; le texte (Jersey 10, taille minimale, contour et ombre) reste net sur téléphone comme sur grand écran.
- Fenêtres en jeu : menu de recrutement en éventail orienté loin de la rue, boutons améliorer/vendre et fiche compacte placés là où ils cachent le moins la rue, annonces et barre du boss en bandeau fin en haut ; tout devient transparent quand un ennemi passe dessous. Échap ou un clic ailleurs ferme.

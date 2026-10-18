# LA TRIBU : contre le tramway du maire

Tower defense satirique en pixel art 16 bits, dans le navigateur, en français québécois.

Le Maire Tramway (personnage fictif) veut poser ses rails jusqu'à l'hôtel de ville. Tu places les citoyens de La Tribu le long de la rue pour arrêter le chantier.

**Satire fictive : tous les personnages sont inventés.**

## Jouer
Ouvre `index.html` (ou la page GitHub Pages). Souris, toucher (mobile, en paysage), clavier ou manette.

- Touche un emplacement « + » pour recruter un citoyen; touche un citoyen pour l'améliorer ou le vendre.
- Clavier : ←→ emplacement · ↑↓ choix · Entrée valider · 1-5 recruter · U améliorer · V vendre · N vague · F vitesse · P pause · M muet
- Manette : croix = emplacements/choix · A valider · B annuler · X vague · Y vitesse · Start pause

## Les citoyens (tours)
| Citoyen | Effet |
|---|---|
| Le Contribuable (calculatrice) | tirs rapides |
| La Pétitionnaire | découragement : dégâts continus sur plusieurs cibles |
| La Déneigeuse | vague de neige : ralentit et repousse |
| Le Bouchon de circulation | des autos bloquent la rue (le tram les écrase) |
| Le Commerçant de Saint-Roch | tourtières (dégâts de zone) + appuis à chaque vague |

## Le chantier (ennemis)
Ouvriers, consultants (la facture monte tant qu'ils sont là), fonctionnaires (« APPROUVÉ ! » soigne les voisins), poseurs de rails, bétonnières blindées, la Poseuse de rails (mini-boss) et le Maire Tramway sur son tram (boss final).

## Quartiers
1. Sainte-Foy (automne) · 2. Saint-Roch / boulevard René-Lévesque (soir) · 3. Vieux-Québec en hiver, jusqu'à l'hôtel de ville.

## Technique
- `game.js` : moteur, interface, écrans · `maps.js` : tracés, emplacements, vagues et rendu des cartes · `sprites.js` : pixel art dessiné par le code (ombrage + contour automatiques)
- `audio.js`, `music.js` : moteur sonore repris de True North Dragons
- PWA : `manifest.webmanifest`
- Tests : `node tools/bot.js [url]` (le bot joue les 3 quartiers) et `node tools/ui.js [url]` (clics, toucher, clavier). Captures dans `shots/`.

## Graphismes et crédits
- Sprites dessinés par le code en résolution double (`sprites.js`) : ombrage 4 tons, contour automatique, animations repos/attaque, niveaux visibles (foulard, épinglette, socle, drapeau).
- Cartes rendues une fois en cache (`maps.js`) : Sainte-Foy en automne, Saint-Roch le soir (lampadaires et fenêtres allumés), Vieux-Québec en hiver (remparts, hôtel de ville, château).
- Fonds du titre et de la BD (`assets/titlebg.jpg`, `assets/intro1.jpg`) repris de True North Dragons (même auteur).
- Polices sous licence SIL OFL 1.1 : Pixelify Sans (The Pixelify Sans Project Authors) et Press Start 2P (The Press Start 2P Project Authors), voir `assets/fonts/OFL-*.txt`.
- `node tools/scenes.js <préfixe>` : captures déterministes (titre, 3 cartes, boss) pour comparer avant/après.

# Efficient Planner

Application web personnelle, en français, pour organiser **l'école, le travail et la vie quotidienne** dans un seul espace. Elle fonctionne dans le navigateur ; la connexion Google et la synchronisation Firebase sont facultatives.

> Tout est enregistré localement. Exportez régulièrement vos données en JSON pour garder une copie.

## Personnalisation et ordre des tâches

Dans Réglages → Personnalisation, ajustez les couleurs de fond et des cartes, le dégradé, la police, la taille de base, les coins, l’espacement et les ombres. Les changements sont prévisualisés pendant la modification puis enregistrés. Le bouton Annuler revient à la modification précédente ; Restaurer conserve vos profils et vos tâches. Les couleurs personnalisées remplacent celles du thème clair et sombre, et le texte principal des cartes et menus est choisi pour contraster avec leur couleur.

Vous pouvez choisir une image PNG, JPEG ou WebP de 200 Ko au maximum pour l’arrière-plan. L’image est enregistrée séparément dans le navigateur de cet appareil : elle n’est pas synchronisée avec Firebase et n’est incluse ni dans l’export de données ni dans l’export de profil. Il faudra la sélectionner à nouveau sur chaque appareil. Les options de couleurs détaillées règlent aussi le menu, les boutons, les bordures, le texte préféré et la transparence des cartes.

Créez des profils d’apparence avec un nom puis appliquez-les depuis la liste. Pour dupliquer un profil, appliquez-le puis créez un nouveau profil sous un autre nom. Les profils peuvent être renommés, modifiés, supprimés, exportés ou importés séparément. Les nouveaux profils conservent aussi la disposition, le thème clair/sombre, l’accent et les couleurs des espaces. Les anciens profils restent utilisables.

Dans le tableau de bord ou une page de projet, activez « Personnaliser la disposition ». Déplacez les cartes avec leur poignée, ajustez leur largeur et hauteur avec les champs ou la poignée dans le coin, changez leur couleur, masquez-les ou réduisez-les. Les flèches permettent également de déplacer les cartes sans glisser. Les commandes dans la barre latérale permettent de déplacer, colorer et masquer les onglets dans leur section. Cliquez sur « Verrouiller la disposition » quand vous avez terminé. Les cartes et onglets masqués restent disponibles en mode personnalisation. Sur petit écran les cartes sont affichées en une colonne. La largeur s’aligne sur une grille et la hauteur est minimale : le contenu reste visible.

Choisissez Noël, Halloween, Printemps, Automne, Cyberpunk, Espace ou Minimaliste dans Réglages → Personnalisation. Les décorations, les animations et leur intensité sont indépendantes ; les couleurs personnalisées ont priorité sur les couleurs d’ambiance. L’option saisonnière choisit Noël en décembre, Halloween en octobre, Printemps de mars à mai et Automne en septembre et novembre. La préférence système de réduction des animations est respectée.

Dans une page de projet, choisissez Ordre manuel puis utilisez la poignée ou les flèches pour déplacer les tâches. Ajoutez des groupes et sous-groupes, assignez les tâches, épinglez-les et choisissez une couleur ou une icône. Les vues liste, grille, Kanban et calendrier montrent les mêmes tâches ; dans Kanban, utilisez le menu Statut ou faites glisser une tâche entre les colonnes. L’ordre est conservé dans la sauvegarde et la synchronisation ; les tris automatiques n’effacent pas cet ordre. Les sous-tâches peuvent être réordonnées dans le formulaire de tâche.

## Synchronisation Google et Firestore

Dans Réglages, connectez-vous avec Google. Lors de la première utilisation sur la nouvelle adresse Firebase, importez votre export JSON de l’ancien site, puis démarrez la synchronisation. Sur un autre appareil, connectez-vous avec le même compte et acceptez la récupération des données en ligne. Une copie locale reste disponible sans Internet ; les modifications en attente sont envoyées après reconnexion.

Un indicateur dans Réglages affiche l’état. Si deux appareils modifient les données en même temps ou hors ligne, la synchronisation détecte le conflit et conserve les données locales : exportez-les avant d’utiliser « Récupérer les données en ligne ». La fusion automatique n’est pas prise en charge. Une connexion Internet est nécessaire à la première connexion Google. Un appareil local est lié au premier compte Google synchronisé pour éviter d’envoyer ses données à un autre compte.

La synchronisation enregistre une copie unique par compte dans Firestore, limitée à 900 000 octets de JSON. L’export JSON reste disponible au-delà de cette limite. Les règles dans `firestore.rules` limitent l’accès aux données au compte correspondant. Elles doivent être publiées séparément et testées avant de considérer la synchronisation opérationnelle. Le forfait gratuit Spark possède des limites d’utilisation ; les sauvegardes planifiées Firestore ne sont pas incluses.

## Tâches récurrentes et échéances au calendrier

Dans une tâche, choisissez une échéance, puis « Chaque semaine ». Sélectionnez les jours (L, M, M, J, V, S, D) et un intervalle en semaines. La répétition peut continuer toujours, se terminer après un nombre d’occurrences (première comprise) ou à une date incluse. Exemple : vendredi, chaque semaine, toujours, pour la feuille de temps.

Chaque occurrence possède son propre statut et ses propres sous-tâches. Les occurrences manquées restent à faire. Vous pouvez modifier ou supprimer une occurrence seule ou celle-ci et les suivantes ; les tâches déjà terminées sont conservées. Pour arrêter une série, modifiez une occurrence, choisissez « Cette occurrence et les suivantes », puis « Ne pas répéter ».

L’option « Afficher l’échéance dans le calendrier » ajoute une bannière de 24 px dans les vues mois, semaine et jour. En semaine et en jour, elle figure au-dessus des heures, avec l’heure d’échéance, sans occuper de créneau ni provoquer de conflit horaire. Cliquez sur la bannière pour modifier la tâche. Les filtres de catégories s’appliquent aussi aux tâches.

Les séries créent les occurrences des 90 prochains jours et prolongent cette période à l’ouverture de l’application, ainsi que lorsqu’on consulte une date plus éloignée dans le calendrier. Aucun onglet ouvert en permanence n’est nécessaire. Les séries et leurs occurrences font partie de la sauvegarde JSON habituelle ; les anciennes sauvegardes restent importables.

## Démarrage rapide

1. Ouvrez `index.html` dans un navigateur récent (Edge, Chrome, Firefox ou Safari).
2. L'application démarre avec un espace vide.
3. Depuis le tableau de bord ou **Réglages → Vos données**, cliquez sur **Charger les données d'exemple** pour explorer une démo complète.

Pour éviter certaines restrictions des navigateurs sur les fichiers locaux, vous pouvez aussi lancer un petit serveur local :

```bash
cd "C:\Users\david\Documents\Obsidian Vault\Spare vault\copilot\projects\EfficientPlanner\outputs\efficient-planner"
python -m http.server 8000
# puis ouvrir http://localhost:8000
```

Aucune installation, compilation ou connexion Internet n'est nécessaire.

## Navigation

| Section | Contenu |
|---|---|
| **Tableau de bord** | Priorités du jour, échéances, retards, agenda, habitudes, progression quotidienne et hebdomadaire. |
| **Tâches** | Toutes les tâches, filtres par catégorie, statut et priorité, tri, recherche, sous-tâches, étiquettes et liens. |
| **Calendrier** | Vues mois, semaine et jour, globale ou par catégorie, avec glisser-déposer, récurrences et détection de conflits. |
| **École** | Sessions, cours, horaires, ressources, évaluations pondérées, moyennes, projections et note nécessaire. |
| **Travail** | Projets, avancement, tâches, réunions, échéances, notes et liens. |
| **Personnel** | Habitudes avec séries, objectifs, listes personnalisées et rappels. |
| **Réglages** | Profil, thème, couleurs, organisation, rappels, export/import et réinitialisation. |

La barre latérale se replie automatiquement sur les petits écrans. Le bouton d'ajout rapide et le bouton flottant ouvrent une nouvelle tâche.

## Fonctionnalités

### Tableau de bord

- **Mes priorités** : classement par urgence, échéance et statut.
- Tâches **aujourd'hui**, **en retard** et **7 prochains jours**.
- **Échéances importantes** : évaluations, travaux scolaires, projets et tâches professionnelles.
- **Agenda du jour**, **habitudes du jour**, **récemment terminées**.
- Anneaux de progression **jour** et **semaine**, moyenne de session et raccourcis vers les fiches.

### Tâches

- Titre, description, catégorie (école / travail / personnel), échéance, priorité et statut.
- Sous-tâches cochables, étiquettes, liens utiles, notes, durée estimée et progression.
- Rattachement à un cours, un projet ou une évaluation.
- Filtres, tri, recherche plein texte et bascule terminé/ouvert.
- **Archivage automatique** des tâches terminées après un délai configurable (7 jours par défaut).

### Calendrier

- Vues **mois**, **semaine** et **jour**, avec navigation précédente/suivante et retour à aujourd'hui.
- Filtres par catégorie et affichage de l'horaire hebdomadaire des cours.
- Création par clic sur une case ou un créneau horaire.
- Modification, suppression et **glisser-déposer** des événements simples.
- Récurrences (quotidienne, hebdomadaire, mensuelle, annuelle) et rappels.
- **Détection de conflits** avant enregistrement, avec confirmation explicite.
- Les séances de cours sont **virtualisées** à partir de l'horaire des cours : aucun doublon d'événement.

### École

- **Sessions** scolaires avec dates et session active.
- **Cours** : code, nom, enseignant, couleur, local, lien en ligne, notes, ressources et plages horaires hebdomadaires.
- Page de cours avec onglets **Tâches**, **Évaluations**, **Notes**, **Événements** et **Ressources**.
- **Évaluations** : type, date, pondération, note maximale, note obtenue, statut et notes.
- **Moyenne pondérée** calculée uniquement sur les évaluations corrigées.
- Pourcentage **évalué / restant**, projection finale et **note nécessaire** pour atteindre un objectif.
- Validation de la somme des pondérations (alerte si le total dépasse ou n'atteint pas 100 %).
- Liaison **tâche ↔ évaluation** : terminer une tâche liée propose d'enregistrer la note.

### Travail

- **Projets** avec statut, échéance, couleur, description, notes et liens.
- Avancement calculé à partir des tâches terminées.
- Tâches, réunions et échéances liées au projet.
- Vue globale des tâches professionnelles et des rencontres.

### Personnel

- **Habitudes** quotidiennes ou sur jours précis, avec cases de suivi, série actuelle, meilleure série et taux de réussite.
- **Objectifs** avec cible, valeur actuelle, unité, échéance et progression.
- **Listes** personnalisées (épicerie, idées, préparatifs) avec ajout, cochage et suppression d'éléments.

### Transversal

- **Saisie rapide** en langage naturel (voir ci-dessous).
- **Recherche globale** dans les tâches, cours, évaluations, projets, événements, habitudes, objectifs et listes.
- **Notifications internes** pour les retards, les échéances et les rappels.
- Thèmes **clair / sombre / système**, couleur d'accent et couleurs des trois espaces.
- Interface **responsive** et respect de `prefers-reduced-motion`.
- **Export / import JSON** et réinitialisation complète.

## Saisie rapide

La saisie rapide reconnaît notamment :

```text
Appeler le client demain 14h !haute #travail ~45m
Réviser le chapitre 5 CR300 vendredi 18h30
Acheter du lait demain 18h #perso !basse ~15m
```

| Élément | Exemples |
|---|---|
| Date | `aujourd'hui`, `demain`, `après-demain`, `dans 3 jours`, `vendredi`, `2026-11-12`, `12/11` |
| Heure | `14h`, `14h30`, `14:30`, `à 9 h` |
| Priorité | `!urgent`, `!haute`, `!normale`, `!basse` |
| Durée | `~45m`, `~2h`, `~1h30` |
| Catégorie | `#travail`, `#école`, `#perso` |
| Étiquette | tout autre `#mot` |
| Cours | code ou nom du cours (`CR300`) |

Sans heure, la tâche est placée en fin de journée. Sans date, elle est planifiée pour aujourd'hui.

## Raccourcis clavier

| Raccourci | Action |
|---|---|
| `N` | Nouvelle tâche |
| `Ctrl` + `K` (ou `Cmd` + `K`) | Recherche globale |
| `/` | Recherche globale |
| `Échap` | Fermer une fenêtre ou la barre latérale |

## Données et sauvegarde

- Stockage : `localStorage`, clé `efficient-planner:v1`.
- Copie de sécurité avant un import : clé `efficient-planner:v1:backup`.
- **Exporter** : Réglages → Vos données → *Exporter en JSON*. Le fichier contient l'intégralité de l'état.
- **Importer** : le fichier remplace les données actuelles après confirmation ; une copie de l'état précédent est conservée localement.
- En cas d'échec d'écriture (mode privé, quota), une bannière invite à exporter.
- Aucune donnée n'est envoyée à un serveur.

### Format des dates

Les dates et heures sont stockées en **ISO local** : `YYYY-MM-DDTHH:mm`. Ce choix évite les décalages de fuseau horaire lors d'un export/import.

## Modèle de données

L'état exporté est un objet JSON unique :

```json
{
  "version": 1,
  "settings": { "...": "..." },
  "sessions": [],
  "courses": [],
  "tasks": [],
  "assessments": [],
  "events": [],
  "projects": [],
  "habits": [],
  "goals": [],
  "lists": [],
  "meta": { "createdAt": "...", "updatedAt": "...", "onboarded": true }
}
```

| Collection | Champs principaux |
|---|---|
| `sessions` | `id`, `name`, `start`, `end`, `active` |
| `courses` | `id`, `sessionId`, `code`, `name`, `teacher`, `color`, `location`, `onlineUrl`, `notes`, `links[]`, `schedule[{weekday,start,end,room}]` |
| `tasks` | `id`, `title`, `description`, `category`, `status`, `priority`, `due`, `estimate`, `courseId`, `projectId`, `assessmentId`, `kind`, `progress`, `subtasks[]`, `tags[]`, `links[]`, `team[]`, `notes`, `completedAt`, `archived` |
| `assessments` | `id`, `courseId`, `name`, `type`, `date`, `weight`, `max`, `grade`, `status`, `notes` |
| `events` | `id`, `title`, `category`, `start`, `end`, `allDay`, `location`, `notes`, `courseId`, `projectId`, `color`, `recurrence{freq,interval,until,weekdays[]}`, `reminders[]` |
| `projects` | `id`, `name`, `description`, `status`, `due`, `color`, `notes`, `links[]` |
| `habits` | `id`, `name`, `color`, `cadence{type,days[]}`, `log{date:true}`, `archived` |
| `goals` | `id`, `title`, `target`, `current`, `unit`, `due`, `notes`, `category` |
| `lists` | `id`, `title`, `items[{id,text,done}]` |
| `settings` | `theme`, `accent`, `colors{school,work,personal}`, `userName`, `defaultCategory`, `weekStartsOn`, `defaultView`, `notifications`, `defaultReminder`, `archiveAfterDays`, `dashboardHabits`, `compactTasks` |

### Calcul des notes

Soit :

- `earned = Σ (note / maximum × 100 × pondération)` sur les évaluations **corrigées** ;
- `poidsCorrigés` et `poidsRestants` la somme des pondérations corrigées et restantes.

```text
moyenne       = earned / poidsCorrigés
projection    = (earned + hypothèse × poidsRestants) / (poidsCorrigés + poidsRestants)
note requise  = (objectif × (poidsCorrigés + poidsRestants) − earned) / poidsRestants
```

Les évaluations non corrigées ne comptent jamais comme zéro. Si le total des pondérations n'est pas 100 %, un avertissement est affiché mais les calculs restent basés sur les poids saisis.

## Structure du projet

```text
efficient-planner/
├─ index.html              # coquille de l'application
├─ css/
│  └─ app.css              # design system, thèmes et responsive
├─ js/
│  ├─ util.js              # dates, formats, recherche, saisie rapide
│  ├─ store.js             # état, persistance, sélecteurs, démo
│  ├─ ui.js                # composants et modales
│  ├─ forms.js             # formulaires de création / édition
│  ├─ app.js               # routeur, actions, thème, notifications
│  └─ views/
│     ├─ common.js         # fragments partagés
│     ├─ dashboard.js
│     ├─ tasks.js
│     ├─ calendar.js
│     ├─ school.js
│     ├─ work.js
│     ├─ personal.js
│     └─ settings.js
└─ tests/
   ├─ make-index.py        # génère tests/index.html
   ├─ run.py               # lance Edge headless
   └─ smoke.js             # suite de fumée (361 assertions)
```

L'application utilise des **scripts classiques** et un espace de noms global `EP` (`EP.U`, `EP.Store`, `EP.Select`, `EP.UI`, `EP.Forms`, `EP.Views`, `EP.App`). Aucun bundler, aucune dépendance npm.

## Tests

La suite de fumée exécute l'interface réelle dans Edge headless : routes, formulaires, calculs de notes, calendrier, glisser-déposer, recherche, import/export, thèmes et raccourcis.

```bash
python tests/make-index.py   # régénère tests/index.html
python tests/run.py          # lance les tests et affiche les échecs
```

Prérequis : Python 3 et Microsoft Edge (ou Chrome). Le script démarre un serveur local sur le port `8137`, ouvre la page de test, lit le résultat JSON et renvoie un code de sortie non nul en cas d'échec.

`tests/index.html` peut aussi être ouvert directement dans un navigateur : la suite s'exécute et affiche un bandeau `SMOKE PASS/FAIL`.

Couverture actuelle : **361 assertions**, 0 échec et 0 erreur console.

## Choix et limites de la v1

- **Local uniquement** : pas de compte, pas de synchronisation, pas de collaboration temps réel.
- **Pas d'IA** ni d'intégration externe complexe.
- Les séances de cours récurrentes ne sont pas des événements individuels : elles se modifient depuis la fiche du cours.
- Les événements récurrents ne se déplacent pas un par un ; on modifie la série.
- Les notifications système dépendent de l'autorisation du navigateur ; les rappels restent visibles dans l'application.
- L'archivage automatique conserve les données : les tâches archivées restent présentes dans l'export JSON.

## Personnalisation

Dans **Réglages → Apparence**, vous pouvez changer :

- le thème (clair, sombre ou système) ;
- la couleur d'accent de l'interface ;
- les couleurs des espaces **École**, **Travail** et **Personnel**.

Les variables CSS correspondantes (`--accent`, `--school`, `--work`, `--personal`) sont appliquées immédiatement à toute l'application.

---

**Efficient Planner v1.0** — un espace calme pour l'école, le travail et la vie quotidienne.

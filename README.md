# Level

**Level** est un carnet de musculation pour iPhone. Tu suis ta séance exercice par exercice, tu saisis poids et répétitions, et chaque série est enregistrée dans **ton propre Google Sheet**. À la fin de chaque exercice, l'appli compare ta performance à la séance précédente et à tes records.

- Programme entièrement modifiable dans le Google Sheet (séances, exercices, séries, repos, supersets)
- Chrono de séance et minuteur de repos
- Supersets affichés sur un même écran
- Exercices au poids du corps avec lest facultatif, comptés en reps équivalentes
- Tes données restent chez toi : aucun serveur, aucun compte à créer

## Fichiers

| Fichier | Rôle |
|---|---|
| `demo.xlsx` | Modèle du carnet : programme d'exemple et quelques séances de démonstration. |
| `Code.gs` | Script à coller dans le Google Sheet. Il fait le lien entre l'appli et tes données. |

## Initialisation

### 1. Créer ton carnet
1. Télécharge `demo.xlsx` et importe-le dans Google Drive.
2. Ouvre-le, puis **Fichier > Enregistrer au format Google Sheets**. Travaille ensuite dans cette version Google Sheets.
3. Adapte l'onglet **Programme** à tes séances (l'onglet **Mode d'emploi** explique chaque colonne). Dans l'onglet **Historique**, supprime les séances d'exemple (lignes 2 et suivantes) quand tu es prêt.

### 2. Installer le script
1. Dans le Google Sheet : **Extensions > Apps Script**, efface le contenu et colle tout `Code_initialisation.gs`.
2. Ligne `const TOKEN = 'change-moi';` : remplace `change-moi` par un code d'accès long et difficile à deviner. Enregistre.
3. Sélectionne la fonction **initialiser** en haut, clique sur **Exécuter** et accepte les autorisations (si Google affiche « application non validée » : *Paramètres avancés > Accéder à…*).
4. **Déployer > Nouveau déploiement > Application Web**, avec *Exécuter en tant que : Moi* et *Qui peut accéder : Tout le monde*. Copie l'adresse qui se termine par **/exec**.

### 3. Connecter l'appli sur l'iPhone
1. Ouvre l'adresse de l'appli Level dans **Safari** : https://dam-11.github.io/LevelApp/
2. **Partager > Sur l'écran d'accueil**, puis ouvre Level depuis l'icône.
3. Dans **Réglages**, colle l'adresse **/exec** et ton code d'accès, puis **Enregistrer et tester**. Indique aussi ton poids de corps si tu fais des exercices lestés.

Ton adresse /exec et ton code d'accès ne sont enregistrés que sur ton iPhone. Ne les partage pas : ensemble, ils donnent accès à ton carnet.

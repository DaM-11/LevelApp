/**
 * @OnlyCurrentDoc
 *
 * Level : script d'initialisation pour un nouvel utilisateur.
 * Il relie l'appli Level (iPhone) à ton propre Google Sheet. Le script n'a accès qu'à ce Google Sheet.
 *
 * Installation :
 * 1. Importe demo.xlsx dans Google Drive, ouvre-le, puis Fichier > Enregistrer au format Google Sheets.
 *    (Un Google Sheet vide fonctionne aussi : l'étape 4 crée les onglets.)
 * 2. Dans ce Google Sheet : Extensions > Apps Script, remplace tout le contenu par ce fichier.
 * 3. Remplace 'change-moi' (ligne TOKEN ci-dessous) par un code d'accès long et difficile à deviner, puis enregistre.
 * 4. Lance une fois la fonction « initialiser » (sélectionne-la en haut, puis Exécuter) et accepte les autorisations.
 * 5. Déployer > Nouveau déploiement > type « Application Web »
 *      - Exécuter en tant que : Moi
 *      - Qui peut accéder : Tout le monde
 *    Copie l'adresse qui se termine par /exec, puis colle-la dans Réglages de l'appli avec le même code d'accès.
 * Après chaque modification de ce script : Déployer > Gérer les déploiements > Modifier > Nouvelle version.
 */

const TOKEN = 'change-moi';          // même valeur à saisir dans l'appli ('' pour désactiver)
const PROGRAMME = 'Programme';
const HISTORIQUE = 'Historique';
const EXERCICES = 'Exercices';
const PROG_HEADERS = ['Séance', 'Ordre', 'Exercice', 'Type', 'Séries', 'Reps visées', 'Repos (s)', 'Superset'];
const EX_HEADERS = ['Exercice', 'Type'];
const HIST_HEADERS = ['ID', 'SessionId', 'Date', 'Séance', 'Exercice', 'Type', 'Série', 'Poids', 'Reps', 'Remplace'];

function initialiser() {
  ensureSheet(PROGRAMME, PROG_HEADERS);
  ensureSheet(EXERCICES, EX_HEADERS);
  ensureSheet(HISTORIQUE, HIST_HEADERS);
}

function doGet() {
  return json({ ok: true, message: 'Level : le script répond.' });
}

function doPost(e) {
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (TOKEN && req.token !== TOKEN) {
      return json({ error: 'Code d’accès incorrect. Vérifie les Réglages de l’appli.' });
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (req.action === 'add') addRows(req.rows || []);
      else if (req.action === 'update') updateRow(req.id, req.values || {});
      else if (req.action === 'delete') deleteRows(req.ids || []);
      else if (req.action === 'addExercise') addExercise(req.name, req.type);
      else if (req.action !== 'all') return json({ error: 'Action inconnue : ' + req.action });
      SpreadsheetApp.flush();
      return json({ programme: readSheet(PROGRAMME), exercices: readSheet(EXERCICES), historique: readSheet(HISTORIQUE) });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json({ error: String((err && err.message) || err) });
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function ensureSheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function headersOf(sh) {
  return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
}

function readSheet(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const values = sh.getDataRange().getValues();
  const headers = values.shift().map(String);
  return values
    .filter(r => r.some(v => v !== ''))
    .map(r => {
      const o = {};
      headers.forEach((h, i) => { if (h) o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; });
      return o;
    });
}

function addRows(rows) {
  if (!rows.length) return;
  const sh = ensureSheet(HISTORIQUE, HIST_HEADERS);
  const headers = headersOf(sh);
  const idCol = headers.indexOf('ID');
  // Ignore les lignes déjà présentes (si l'appli renvoie une séance après une coupure réseau)
  const existing = new Set();
  if (idCol >= 0 && sh.getLastRow() > 1) {
    sh.getRange(2, idCol + 1, sh.getLastRow() - 1, 1).getValues().forEach(v => existing.add(String(v[0])));
  }
  const data = rows
    .filter(r => !existing.has(String(r.ID)))
    .map(r => headers.map(h => {
      const v = r[h];
      if (v === undefined || v === null) return '';
      if (h === 'Date') return new Date(v);
      return v;
    }));
  if (data.length) sh.getRange(sh.getLastRow() + 1, 1, data.length, headers.length).setValues(data);
}

// Ajoute un exercice à la liste s'il n'y est pas déjà (comparaison sans tenir compte des majuscules)
function addExercise(name, type) {
  name = String(name || '').trim();
  if (!name) throw new Error('Nom d’exercice vide.');
  const sh = ensureSheet(EXERCICES, EX_HEADERS);
  const last = sh.getLastRow();
  const names = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(v => String(v[0]).trim().toLowerCase()) : [];
  if (names.indexOf(name.toLowerCase()) >= 0) return;
  // première ligne vide de la colonne A (les lignes préparées sont déjà mises en forme)
  let row = names.indexOf('') >= 0 ? names.indexOf('') + 2 : last + 1;
  sh.getRange(row, 1, 1, 2).setValues([[name, type || 'Guidée']]);
}

function findRow(sh, headers, id) {
  const idCol = headers.indexOf('ID');
  if (idCol < 0 || sh.getLastRow() < 2) return -1;
  const ids = sh.getRange(2, idCol + 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return -1;
}

function updateRow(id, values) {
  const sh = ensureSheet(HISTORIQUE, HIST_HEADERS);
  const headers = headersOf(sh);
  const row = findRow(sh, headers, id);
  if (row < 0) throw new Error('Série introuvable dans le Google Sheet.');
  Object.keys(values).forEach(k => {
    const col = headers.indexOf(k);
    if (col >= 0) sh.getRange(row, col + 1).setValue(values[k]);
  });
}

function deleteRows(ids) {
  const sh = ensureSheet(HISTORIQUE, HIST_HEADERS);
  const headers = headersOf(sh);
  const rows = ids.map(id => findRow(sh, headers, id)).filter(r => r > 0).sort((a, b) => b - a);
  rows.forEach(r => sh.deleteRow(r));
}

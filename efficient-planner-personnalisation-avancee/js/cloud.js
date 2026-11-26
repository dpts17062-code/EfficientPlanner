/* Synchronisation facultative, avec contrôle de version côté serveur. */
(function () {
  'use strict';
  const EP = window.EP;
  const META_KEY = 'efficient-planner:cloud:v1';
  const config = {
    apiKey: 'AIzaSyCpXba6u2GvE4eyWNtwvxc1W3qpDDsAoZI',
    authDomain: 'efficient-planner-a2d3c.firebaseapp.com',
    projectId: 'efficient-planner-a2d3c',
    appId: '1:594971024337:web:e78774c7162fc3f8a15ef0'
  };
  let sdk, auth, db, user = null, timer, busy = false, applying = false, generation = 0;
  let message = 'Non connecté. Vos données restent sur cet appareil.';
  let meta = readMeta();

  function readMeta() {
    try { return JSON.parse(localStorage.getItem(META_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function saveMeta() { localStorage.setItem(META_KEY, JSON.stringify(meta)); }
  function status(text) {
    if (text) message = text;
    const el = document.getElementById('cloud-status');
    if (el) el.textContent = message;
    return message;
  }
  function announce(text, type) {
    status(text);
    EP.UI.toast(text, { type: type || 'info', duration: 6500 });
  }
  function cloudError(error) {
    if (error && error.code === 'permission-denied') return 'Accès refusé : vérifiez que les règles Firestore ont été publiées.';
    if (error && error.code === 'auth/popup-closed-by-user') return 'Connexion annulée.';
    if (error && error.message === 'conflict') return 'Conflit : des données ont changé sur un autre appareil. Exportez les données locales, puis récupérez les données en ligne.';
    if (error && error.message === 'too-large') return 'Données trop volumineuses pour cette synchronisation. Exportez une sauvegarde JSON.';
    return 'Synchronisation impossible pour le moment. Vos modifications restent sur cet appareil. Vérifiez Internet et réessayez.';
  }
  function hasData() {
    const s = EP.Store.get();
    return ['tasks','courses','sessions','events','projects','assessments','habits','goals','lists','taskSeries'].some(k => (s[k] || []).length);
  }
  function schedule() {
    clearTimeout(timer);
    if (user && meta.uid === user.uid && meta.ready && meta.dirty) timer = setTimeout(sync, 1800);
  }
  function localChanged(reason) {
    if (applying || reason === 'cloud:import') return;
    generation++;
    if (meta.uid && meta.ready) {
      meta.dirty = true;
      try { saveMeta(); } catch (e) { status('Stockage indisponible : exportez vos données.'); return; }
      status('Modifications en attente de synchronisation.');
      schedule();
    }
  }
  async function loadSDK() {
    if (sdk) return sdk;
    const [app, a, f] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js')
    ]);
    sdk = { ...app, ...a, ...f };
    const instance = app.initializeApp(config);
    auth = a.getAuth(instance);
    db = f.getFirestore(instance);
    a.onAuthStateChanged(auth, async (next) => {
      user = next;
      if (!next) { status('Non connecté. Vos données restent sur cet appareil.'); return; }
      if (meta.uid && meta.uid !== next.uid) {
        await a.signOut(auth);
        status('Cet appareil contient les données d’un autre compte. Exportez-les avant de changer de compte.');
        return;
      }
      if (!meta.ready) { status('Connecté : choisissez Synchroniser maintenant pour démarrer.'); return; }
      status('Connecté : vérification des données…');
      sync();
    });
    return sdk;
  }
  async function login() {
    try {
      await loadSDK();
      const result = await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider());
      if (meta.uid && meta.uid !== result.user.uid) return;
      user = result.user;
      status('Connecté : choisissez Synchroniser maintenant pour démarrer.');
      if (!meta.ready) await sync();
    } catch (e) { announce(cloudError(e), 'error'); }
  }
  async function logout() {
    if (!auth || !user) { status('Vous êtes déjà déconnecté.'); return; }
    if (busy) { announce('Attendez la fin de la synchronisation avant de vous déconnecter.', 'info'); return; }
    if (meta.dirty) { announce('Synchronisation en attente : reconnectez-vous et synchronisez avant de vous déconnecter.', 'error'); return; }
    try { clearTimeout(timer); await sdk.signOut(auth); user = null; status('Déconnecté. Les données locales restent sur cet appareil.'); }
    catch (e) { announce(cloudError(e), 'error'); }
  }
  function ref() { return sdk.doc(db, 'planners', user.uid); }
  async function applyRemote(data, revision) {
    const previousGeneration = generation;
    const ok = await EP.UI.confirm({ title: 'Récupérer les données en ligne ?',
      message: 'Les données en ligne remplaceront celles affichées sur cet appareil.',
      detail: 'Exportez d’abord les données locales en JSON si vous souhaitez les conserver.',
      confirmLabel: 'Récupérer', danger: false });
    if (!ok) return false;
    if (previousGeneration !== generation) throw new Error('conflict');
    applying = true;
    try {
      EP.Store.importJSON(data);
      meta = { uid: user.uid, revision: revision, ready: true, dirty: false };
      saveMeta();
    } finally { applying = false; }
    return true;
  }
  async function establish() {
    const snap = await sdk.getDocFromServer(ref());
    if (snap.exists()) {
      const cloud = snap.data();
      if (typeof cloud.data !== 'string' || !Number.isSafeInteger(cloud.revision)) throw new Error('invalid');
      if (!(await applyRemote(cloud.data, cloud.revision))) {
        status('Synchronisation non activée. Vos données locales sont conservées.');
        return false;
      }
    } else {
      if (hasData()) {
        const ok = await EP.UI.confirm({ title: 'Synchroniser cet appareil ?',
          message: 'Les données actuelles seront enregistrées dans votre compte Google pour être accessibles sur vos autres appareils.',
          detail: 'Conservez votre export JSON comme sauvegarde.', confirmLabel: 'Activer', danger: false });
        if (!ok) return false;
      }
      meta = { uid: user.uid, revision: 0, ready: true, dirty: true };
      saveMeta();
    }
    return true;
  }
  async function sync() {
    if (busy) return;
    if (!user || !sdk) { announce('Connectez-vous avec Google pour synchroniser.', 'info'); return; }
    if (meta.uid && meta.uid !== user.uid) { announce('Le compte Google ne correspond pas aux données locales.', 'error'); return; }
    busy = true;
    try {
      status('Synchronisation en cours…');
      if (!meta.ready && !(await establish())) return;
      if (!meta.dirty) {
        const started = generation;
        const snap = await sdk.getDocFromServer(ref());
        if (!snap.exists()) throw new Error('conflict');
        const remote = snap.data();
        if (remote.revision !== meta.revision) {
          if (started !== generation || meta.dirty) throw new Error('conflict');
          applying = true;
          try { EP.Store.importJSON(remote.data); meta.revision = remote.revision; saveMeta(); }
          finally { applying = false; }
        }
      } else {
        const data = EP.Store.exportJSON();
        if (new TextEncoder().encode(data).length > 900000) throw new Error('too-large');
        const started = generation, expected = meta.revision;
        const nextRevision = await sdk.runTransaction(db, async (tx) => {
          const snap = await tx.get(ref());
          const revision = snap.exists() ? snap.data().revision : 0;
          if (revision !== expected) throw new Error('conflict');
          tx.set(ref(), { data: data, revision: revision + 1, updatedAt: Date.now() });
          return revision + 1;
        });
        meta.revision = nextRevision;
        meta.dirty = generation !== started;
        saveMeta();
      }
      status(meta.dirty ? 'Modifications en attente de synchronisation.' : 'Synchronisé avec ' + (user.email || 'votre compte Google') + '.');
    } catch (e) { status(cloudError(e)); }
    finally { busy = false; if (meta.dirty && message.startsWith('Modifications en attente')) schedule(); }
  }
  async function download() {
    if (!user || !sdk) { announce('Connectez-vous avec Google pour récupérer les données.', 'info'); return; }
    if (busy) return;
    busy = true;
    try {
      const snap = await sdk.getDocFromServer(ref());
      if (!snap.exists()) { announce('Aucune donnée en ligne pour ce compte.'); return; }
      const remote = snap.data();
      if (await applyRemote(remote.data, remote.revision)) announce('Données en ligne récupérées.', 'success');
    } catch (e) { announce(cloudError(e), 'error'); }
    finally { busy = false; }
  }
  function init() {
    EP.Store.subscribe(localChanged);
    window.addEventListener('online', () => {
      if (!sdk) loadSDK().then(() => { if (user && meta.ready) sync(); }).catch(() => status('Connexion impossible : vos données restent sur cet appareil.'));
      else if (user && meta.ready) sync();
    });
    window.addEventListener('focus', () => { if (user && meta.ready) sync(); });
    loadSDK().catch(() => { if (meta.uid) status('Hors ligne : les données restent sur cet appareil.'); });
  }
  function mountSettings() {
    status();
    [['cloud-login', login], ['cloud-sync', sync], ['cloud-download', download], ['cloud-logout', logout]].forEach(([id, fn]) => {
      const el = document.getElementById(id); if (el) el.addEventListener('click', fn);
    });
  }
  EP.Cloud = { init, status, mountSettings };
})();

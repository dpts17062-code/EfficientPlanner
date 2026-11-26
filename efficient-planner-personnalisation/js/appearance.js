/* Préférences d’apparence et profils ; aucune donnée de tâche n’est modifiée. */
(function () {
  'use strict';
  const EP = window.EP, U = EP.U, esc = U.esc;
  const DEFAULTS = Object.freeze({ customColors: false, background: '#f5f7fb', surface: '#ffffff', gradient: false, gradientEnd: '#dce8ff', font: 'default', fontSize: 14, radius: 12, density: 'standard', shadows: true });
  const fonts = { default: '', system: 'system-ui, sans-serif', arial: 'Arial, sans-serif', georgia: 'Georgia, serif', verdana: 'Verdana, sans-serif' };
  let previous = null;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const hex = (v, fallback) => /^#[0-9a-f]{6}$/i.test(String(v)) ? v : fallback;
  function clean(value) {
    const v = value && typeof value === 'object' ? value : {};
    return {
      customColors: v.customColors === true,
      background: hex(v.background, DEFAULTS.background), surface: hex(v.surface, DEFAULTS.surface),
      gradient: v.gradient === true, gradientEnd: hex(v.gradientEnd, DEFAULTS.gradientEnd),
      font: Object.prototype.hasOwnProperty.call(fonts, v.font) ? v.font : 'default',
      fontSize: U.clamp(Number(v.fontSize) || 14, 12, 20),
      radius: U.clamp(Number.isFinite(Number(v.radius)) ? Number(v.radius) : 12, 0, 30),
      density: ['compact', 'standard', 'spacious'].includes(v.density) ? v.density : 'standard',
      shadows: v.shadows !== false
    };
  }
  function read(raw) {
    const v = raw && typeof raw === 'object' ? raw : {};
    const profiles = Array.isArray(v.profiles) ? v.profiles.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string').slice(0, 30).map(p => ({ id: p.id.slice(0, 100), name: p.name.slice(0, 60), values: clean(p.values) })) : [];
    return { values: clean(v.values), profiles: profiles, activeId: typeof v.activeId === 'string' ? v.activeId : '' };
  }
  function ink(bg) {
    const parts = [1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
    const l = .2126 * parts[0] + .7152 * parts[1] + .0722 * parts[2];
    return (l + .05) / .05 >= 1.05 / (l + .05) ? '#000000' : '#ffffff';
  }
  function apply(raw) {
    const v = read(raw).values, root = document.documentElement, body = document.body;
    ['--bg', '--bg-soft', '--surface', '--surface-2', '--surface-3', '--surface-4', '--sidebar-bg', '--topbar-bg', '--text', '--text-2', '--text-3', '--border', '--border-strong', '--font-sans', '--radius-xs', '--radius-sm', '--radius', '--radius-lg', '--radius-xl', '--shadow-xs', '--shadow-sm', '--shadow-md', '--shadow-lg', '--appearance-gradient'].forEach(k => root.style.removeProperty(k));
    if (v.customColors) {
      const text = ink(v.surface), mix = text === '#000000' ? '#000' : '#fff';
      const vars = { '--bg': v.background, '--bg-soft': v.background, '--surface': v.surface, '--surface-2': v.surface, '--surface-3': 'color-mix(in srgb, ' + v.surface + ' 93%, ' + mix + ')', '--surface-4': 'color-mix(in srgb, ' + v.surface + ' 87%, ' + mix + ')', '--sidebar-bg': v.surface, '--topbar-bg': v.surface, '--text': text, '--text-2': text, '--text-3': text, '--border': 'color-mix(in srgb, ' + v.surface + ' 75%, ' + mix + ')', '--border-strong': 'color-mix(in srgb, ' + v.surface + ' 60%, ' + mix + ')', '--appearance-gradient': v.gradientEnd };
      Object.entries(vars).forEach(([k, val]) => root.style.setProperty(k, val));
    }
    if (v.font !== 'default') root.style.setProperty('--font-sans', fonts[v.font]);
    [['--radius-xs', .58], ['--radius-sm', .75], ['--radius', 1], ['--radius-lg', 1.33], ['--radius-xl', 1.83]].forEach(([k, n]) => root.style.setProperty(k, Math.round(v.radius * n) + 'px'));
    if (!v.shadows) ['--shadow-xs', '--shadow-sm', '--shadow-md', '--shadow-lg'].forEach(k => root.style.setProperty(k, 'none'));
    body.style.fontSize = v.fontSize + 'px';
    body.dataset.density = v.density;
    body.dataset.customBg = v.customColors && v.gradient ? 'gradient' : 'solid';
  }
  function html(raw) {
    const a = read(raw), v = a.values;
    const opt = (val, label, selected) => '<option value="' + esc(val) + '"' + (val === selected ? ' selected' : '') + '>' + esc(label) + '</option>';
    return '<div class="card-head"><div><h2>' + EP.UI.icon('sun', 17) + ' Personnalisation</h2><p>Personnalisez votre espace et enregistrez plusieurs profils.</p></div></div>' +
      '<div class="appearance-grid">' +
      '<label class="field"><span class="field-label">Couleurs personnalisées</span><select class="input" id="ap-colors">' + opt('off','Selon le thème', v.customColors ? 'on':'off') + opt('on','Personnalisées', v.customColors ? 'on':'off') + '</select></label>' +
      '<label class="field"><span class="field-label">Arrière-plan</span><input class="input" type="color" id="ap-background" value="' + v.background + '"></label>' +
      '<label class="field"><span class="field-label">Cartes et menus</span><input class="input" type="color" id="ap-surface" value="' + v.surface + '"></label>' +
      '<label class="field"><span class="field-label">Dégradé de l’arrière-plan</span><select class="input" id="ap-gradient">' + opt('off','Désactivé',v.gradient?'on':'off') + opt('on','Activé',v.gradient?'on':'off') + '</select></label>' +
      '<label class="field"><span class="field-label">Deuxième couleur du dégradé</span><input class="input" type="color" id="ap-gradient-end" value="' + v.gradientEnd + '"></label>' +
      '<label class="field"><span class="field-label">Police</span><select class="input" id="ap-font">' + [['default','Par défaut'],['system','Système'],['arial','Arial'],['georgia','Georgia'],['verdana','Verdana']].map(x => opt(x[0],x[1],v.font)).join('') + '</select></label>' +
      '<label class="field"><span class="field-label">Taille du texte de base : <output id="ap-font-value">' + v.fontSize + '</output> px</span><input type="range" id="ap-size" min="12" max="20" value="' + v.fontSize + '"></label>' +
      '<label class="field"><span class="field-label">Arrondi des coins : <output id="ap-radius-value">' + v.radius + '</output> px</span><input type="range" id="ap-radius" min="0" max="30" value="' + v.radius + '"></label>' +
      '<label class="field"><span class="field-label">Espacement</span><select class="input" id="ap-density">' + opt('compact','Compact',v.density) + opt('standard','Standard',v.density) + opt('spacious','Espacé',v.density) + '</select></label>' +
      '<label class="field"><span class="field-label">Ombres</span><select class="input" id="ap-shadows">' + opt('on','Activées',v.shadows?'on':'off') + opt('off','Désactivées',v.shadows?'on':'off') + '</select></label>' +
      '</div><p class="muted small appearance-editor-note">Les couleurs personnalisées s’appliquent aux modes clair et sombre. Le texte des cartes et menus est ajusté automatiquement.</p>' +
      '<div class="appearance-actions"><button type="button" class="btn btn-soft" id="ap-undo">Annuler la dernière modification</button><button type="button" class="btn btn-ghost" id="ap-reset">Restaurer l’apparence par défaut</button></div>' +
      '<div class="card-head" style="margin-top:24px"><div><h3>Profils d’apparence</h3><p>Enregistrez, appliquez ou partagez vos réglages visuels.</p></div></div>' +
      '<div class="appearance-grid"><label class="field"><span class="field-label">Profils enregistrés</span><select class="input" id="ap-profile"><option value="">Choisir un profil</option>' + a.profiles.map(p => opt(p.id,p.name,a.activeId)).join('') + '</select></label>' +
      '<label class="field"><span class="field-label">Nom du profil</span><input class="input" id="ap-name" maxlength="60" placeholder="Ex. Travail"></label></div>' +
      '<div class="appearance-actions"><button type="button" class="btn btn-primary" id="ap-save-profile">Créer un profil</button><button type="button" class="btn btn-soft" id="ap-load-profile">Appliquer</button><button type="button" class="btn btn-soft" id="ap-update-profile">Mettre à jour</button><button type="button" class="btn btn-soft" id="ap-rename-profile">Renommer</button><button type="button" class="btn btn-ghost" id="ap-delete-profile">Supprimer</button><button type="button" class="btn btn-ghost" id="ap-export-profile">Exporter</button><button type="button" class="btn btn-ghost" id="ap-import-profile">Importer</button><input type="file" id="ap-file" accept=".json,application/json" hidden></div>';
  }
  function mount() {
    const box = document.getElementById('appearance-editor'); if (!box) return;
    let state = read(EP.Store.get().settings.appearance);
    const el = id => document.getElementById('ap-' + id);
    function draw() { box.innerHTML = html(state); mount(); }
    function save(next, undo) {
      if (undo !== false) previous = clone(state);
      state = read(next);
      EP.Store.setSettings({ appearance: state });
      apply(state);
    }
    function collect() { return clean({ customColors: el('colors').value === 'on', background: el('background').value, surface: el('surface').value, gradient: el('gradient').value === 'on', gradientEnd: el('gradient-end').value, font: el('font').value, fontSize: el('size').value, radius: el('radius').value, density: el('density').value, shadows: el('shadows').value === 'on' }); }
    const ids = ['colors','background','surface','gradient','gradient-end','font','size','radius','density','shadows'];
    ids.forEach(id => {
      el(id).addEventListener('input', () => { const v = collect(); el('font-value').textContent = v.fontSize; el('radius-value').textContent = v.radius; apply({ values: v }); });
      el(id).addEventListener('change', () => { const next = clone(state); next.values = collect(); next.activeId = ''; save(next); });
    });
    el('undo').onclick = () => { if (!previous) return EP.UI.toast('Aucune modification à annuler.', {type:'info'}); const undo = previous; previous = clone(state); save(undo, false); draw(); };
    el('reset').onclick = async () => { if (!(await EP.UI.confirm({title:'Restaurer l’apparence ?',message:'Les réglages visuels actuels seront réinitialisés. Vos profils enregistrés et vos données seront conservés.',confirmLabel:'Restaurer',danger:false}))) return; const next = clone(state); next.values = clean({}); next.activeId = ''; save(next); draw(); };
    const selected = () => state.profiles.find(p => p.id === el('profile').value);
    const requireProfile = () => { const p = selected(); if (!p) EP.UI.toast('Choisissez un profil.', {type:'error'}); return p; };
    const requireName = () => { const name = el('name').value.trim(); if (!name) EP.UI.toast('Entrez un nom de profil.', {type:'error'}); return name; };
    el('save-profile').onclick = () => { const name = requireName(); if (!name) return; if (state.profiles.length >= 30) return EP.UI.toast('Maximum de 30 profils.', {type:'error'}); const next = clone(state); const id = U.uid('appearance'); next.profiles.push({id, name, values: clone(state.values)}); next.activeId = id; save(next); draw(); };
    el('load-profile').onclick = () => { const p = requireProfile(); if (!p) return; const next = clone(state); next.values = clone(p.values); next.activeId = p.id; save(next); draw(); };
    el('update-profile').onclick = () => { const p = requireProfile(); if (!p) return; const next = clone(state); next.profiles.find(x => x.id === p.id).values = clone(state.values); next.activeId = p.id; save(next); draw(); };
    el('rename-profile').onclick = () => { const p = requireProfile(), name = requireName(); if (!p || !name) return; const next = clone(state); next.profiles.find(x => x.id === p.id).name = name; next.activeId = p.id; save(next); draw(); };
    el('delete-profile').onclick = async () => { const p = requireProfile(); if (!p) return; if (!(await EP.UI.confirm({title:'Supprimer ce profil ?',message:'Le profil « ' + p.name + ' » sera supprimé. Votre apparence actuelle restera appliquée.',confirmLabel:'Supprimer'}))) return; const next = clone(state); next.profiles = next.profiles.filter(x => x.id !== p.id); if (next.activeId === p.id) next.activeId = ''; save(next); draw(); };
    el('export-profile').onclick = () => { const p = requireProfile(); if (p) U.download('efficient-planner-profil.json', JSON.stringify({ format:'efficient-planner-appearance', version:1, name:p.name, values:p.values }, null, 2)); };
    el('import-profile').onclick = () => el('file').click();
    el('file').onchange = async () => { const file = el('file').files[0]; if (!file) return; try { if (file.size > 50000) throw Error(); const data = JSON.parse(await file.text()); if (!data || data.format !== 'efficient-planner-appearance' || data.version !== 1 || typeof data.name !== 'string' || !data.values || typeof data.values !== 'object' || state.profiles.length >= 30) throw Error(); const next = clone(state); const id = U.uid('appearance'); next.profiles.push({id, name:data.name.slice(0,60), values:clean(data.values)}); next.activeId = ''; save(next); draw(); EP.UI.toast('Profil importé. Sélectionnez-le pour l’appliquer.', {type:'success'}); } catch (e) { EP.UI.toast('Ce fichier de profil est invalide ou la limite de 30 profils est atteinte.', {type:'error'}); } };
  }
  EP.Appearance = { apply, html, mount, clean, read };
})();

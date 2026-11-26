/* Préférences d’apparence et profils ; aucune donnée de tâche n’est modifiée. */
(function () {
  'use strict';
  const EP = window.EP, U = EP.U, esc = U.esc;
  const DEFAULTS = Object.freeze({ customColors: false, background: '#f5f7fb', surface: '#ffffff', gradient: false, gradientEnd: '#dce8ff', font: 'default', fontSize: 14, radius: 12, density: 'standard', shadows: true, scene:'minimal', decorations:true, animations:true, intensity:60, seasonal:false, sceneColors:true });
  const scenes = { minimal:['Minimaliste','',''], christmas:['Noël','#f0f7f3','#ffffff'], halloween:['Halloween','#211629','#302236'], spring:['Printemps','#f8edf3','#ffffff'], autumn:['Automne','#f8eddf','#fffaf4'], cyberpunk:['Cyberpunk','#100f27','#211b3c'], space:['Espace','#0a1230','#162245'] };
  const fonts = { default: '', system: 'system-ui, sans-serif', arial: 'Arial, sans-serif', georgia: 'Georgia, serif', verdana: 'Verdana, sans-serif' };
  const iconChoices=['school','briefcase','heart','book','folder','star','target','calendar'];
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
      shadows: v.shadows !== false,
      scene: Object.prototype.hasOwnProperty.call(scenes, v.scene) ? v.scene : 'minimal',
      decorations: v.decorations !== false, animations: v.animations !== false,
      intensity: U.clamp(Number.isFinite(Number(v.intensity)) ? Number(v.intensity) : 60, 0, 100),
      seasonal: v.seasonal === true, sceneColors: v.sceneColors !== false
      , details: v.details === true, menuColor:hex(v.menuColor,'#ffffff'), buttonColor:hex(v.buttonColor,'#6366f1'), borderColor:hex(v.borderColor,'#d3d8e6'), textColor:hex(v.textColor,'#18202f'), cardOpacity:U.clamp(Number.isFinite(Number(v.cardOpacity)) ? Number(v.cardOpacity) : 100, 70, 100), backgroundImage: /^img_[a-z0-9]+$/i.test(v.backgroundImage || '') ? v.backgroundImage : '', iconSchool:iconChoices.includes(v.iconSchool)?v.iconSchool:'school',iconWork:iconChoices.includes(v.iconWork)?v.iconWork:'briefcase',iconPersonal:iconChoices.includes(v.iconPersonal)?v.iconPersonal:'heart'
    };
  }
  function read(raw) {
    const v = raw && typeof raw === 'object' ? raw : {};
    const profiles = Array.isArray(v.profiles) ? v.profiles.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string').slice(0, 30).map(p => ({ id: p.id.slice(0, 100), name: p.name.slice(0, 60), values: clean(p.values), layouts: p.layouts && typeof p.layouts === 'object' && !Array.isArray(p.layouts) ? clone(p.layouts) : null, base:p.base && typeof p.base === 'object' ? cleanBase(p.base) : null })) : [];
    return { values: clean(v.values), profiles: profiles, activeId: typeof v.activeId === 'string' ? v.activeId : '' };
  }
  function cleanBase(value) {
    const v=value || {}, colors=v.colors || {};
    return {theme:['light','dark','system'].includes(v.theme)?v.theme:'system', accent:hex(v.accent,'#6366f1'), colors:{school:hex(colors.school,'#6366f1'),work:hex(colors.work,'#0ea5e9'),personal:hex(colors.personal,'#f59e0b')}};
  }
  function ink(bg) {
    const parts = [1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
    const l = .2126 * parts[0] + .7152 * parts[1] + .0722 * parts[2];
    return (l + .05) / .05 >= 1.05 / (l + .05) ? '#000000' : '#ffffff';
  }
  function luminance(bg) { const c=[1,3,5].map(i=>parseInt(bg.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]; }
  function contrast(a,b) { const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
  function blend(a,b,weight) { const parts=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*weight+parseInt(b.slice(i,i+2),16)*(1-weight)).toString(16).padStart(2,'0'));return '#'+parts.join(''); }
  function apply(raw) {
    const v = read(raw).values, root = document.documentElement, body = document.body;
    ['--bg', '--bg-soft', '--surface', '--surface-2', '--surface-3', '--surface-4', '--sidebar-bg', '--topbar-bg', '--text', '--text-2', '--text-3', '--border', '--border-strong', '--font-sans', '--radius-xs', '--radius-sm', '--radius', '--radius-lg', '--radius-xl', '--shadow-xs', '--shadow-sm', '--shadow-md', '--shadow-lg', '--appearance-gradient','--appearance-menu-ink','--appearance-bg-image','--appearance-card-bg'].forEach(k => root.style.removeProperty(k));
    const settings=EP.Store.get().settings, baseAccent=hex(settings.accent,'#6366f1');
    root.style.setProperty('--accent',baseAccent);
    root.style.setProperty('--accent-soft',U.hexToRgba(baseAccent,root.getAttribute('data-theme')==='dark'?.24:.13));
    root.style.setProperty('--accent-ink',ink(baseAccent));
    const month = new Date().getMonth();
    const scene = v.seasonal ? (month === 11 ? 'christmas' : month === 9 ? 'halloween' : month >= 2 && month <= 4 ? 'spring' : month >= 8 && month <= 10 ? 'autumn' : 'minimal') : v.scene;
    const useSceneColors = !v.customColors && v.sceneColors && scene !== 'minimal';
    if (v.customColors || useSceneColors || v.details) {
      const dark=root.getAttribute('data-theme')==='dark';
      const original = v.customColors ? v.surface : useSceneColors ? scenes[scene][2] : dark ? '#121a2d' : '#ffffff';
      const background = v.customColors ? v.background : useSceneColors ? scenes[scene][1] : dark ? '#0a0f1e' : '#f5f7fb';
      const surface = v.details ? blend(original,background,v.cardOpacity/100) : original;
      if(v.details)root.style.setProperty('--appearance-card-bg',U.hexToRgba(original,v.cardOpacity/100));
      const text = v.details && contrast(v.textColor,surface)>=4.5 ? v.textColor : ink(surface), mix = luminance(text)<.5 ? '#000' : '#fff';
      const vars = { '--bg': background, '--bg-soft': background, '--surface': surface, '--surface-2': surface, '--surface-3': 'color-mix(in srgb, ' + surface + ' 93%, ' + mix + ')', '--surface-4': 'color-mix(in srgb, ' + surface + ' 87%, ' + mix + ')', '--sidebar-bg': surface, '--topbar-bg': surface, '--text': text, '--text-2': text, '--text-3': text, '--border': 'color-mix(in srgb, ' + surface + ' 75%, ' + mix + ')', '--border-strong': 'color-mix(in srgb, ' + surface + ' 60%, ' + mix + ')', '--appearance-gradient': v.gradientEnd };
      Object.entries(vars).forEach(([k, val]) => root.style.setProperty(k, val));
    }
    if(v.details){
      root.style.setProperty('--sidebar-bg',v.menuColor);root.style.setProperty('--topbar-bg',v.menuColor);
      root.style.setProperty('--appearance-menu-ink',contrast(v.textColor,v.menuColor)>=4.5?v.textColor:ink(v.menuColor));
      root.style.setProperty('--accent',v.buttonColor);root.style.setProperty('--accent-soft',U.hexToRgba(v.buttonColor,.15));root.style.setProperty('--accent-ink',ink(v.buttonColor));
      root.style.setProperty('--border',v.borderColor);root.style.setProperty('--border-strong',v.borderColor);
    }
    if (v.font !== 'default') root.style.setProperty('--font-sans', fonts[v.font]);
    [['--radius-xs', .58], ['--radius-sm', .75], ['--radius', 1], ['--radius-lg', 1.33], ['--radius-xl', 1.83]].forEach(([k, n]) => root.style.setProperty(k, Math.round(v.radius * n) + 'px'));
    if (!v.shadows) ['--shadow-xs', '--shadow-sm', '--shadow-md', '--shadow-lg'].forEach(k => root.style.setProperty(k, 'none'));
    body.style.fontSize = v.fontSize + 'px';
    body.dataset.density = v.density;
    let image='';
    if(v.backgroundImage){try{image=localStorage.getItem('efficient-planner:background:'+v.backgroundImage)||'';}catch(e){/* stockage indisponible */}}
    if(!/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(image) || image.length > 280000) image='';
    if(image) root.style.setProperty('--appearance-bg-image','url("'+image+'")');
    body.dataset.customBg = image ? 'image' : v.customColors && v.gradient ? 'gradient' : 'solid';
    body.dataset.scene = v.decorations ? scene : 'minimal';
    body.dataset.sceneMotion = v.animations ? 'on' : 'off';
    body.dataset.appearanceDetails = v.details ? 'on' : 'off';
    root.style.setProperty('--scene-intensity', String(v.intensity / 100));
    [['school',v.iconSchool],['work',v.iconWork],['personal',v.iconPersonal]].forEach(([key,icon])=>{const old=document.querySelector('.nav-link[data-nav="'+key+'"] > svg');if(old)old.outerHTML=EP.UI.icon(icon,18);});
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
      '<label class="field"><span class="field-label">Image de fond (PNG, JPEG, WebP ; 200 Ko max.)</span><input class="input" type="file" accept="image/png,image/jpeg,image/webp" id="ap-image"></label>' +
      '<div class="field"><span class="field-label">Image de fond</span><button type="button" class="btn btn-ghost" id="ap-remove-image">Retirer l’image</button><span class="hint">L’image reste sur cet appareil et n’est pas incluse dans l’export.</span></div>' +
      '<label class="field"><span class="field-label">Police</span><select class="input" id="ap-font">' + [['default','Par défaut'],['system','Système'],['arial','Arial'],['georgia','Georgia'],['verdana','Verdana']].map(x => opt(x[0],x[1],v.font)).join('') + '</select></label>' +
      '<label class="field"><span class="field-label">Taille du texte de base : <output id="ap-font-value">' + v.fontSize + '</output> px</span><input type="range" id="ap-size" min="12" max="20" value="' + v.fontSize + '"></label>' +
      '<label class="field"><span class="field-label">Arrondi des coins : <output id="ap-radius-value">' + v.radius + '</output> px</span><input type="range" id="ap-radius" min="0" max="30" value="' + v.radius + '"></label>' +
      '<label class="field"><span class="field-label">Espacement</span><select class="input" id="ap-density">' + opt('compact','Compact',v.density) + opt('standard','Standard',v.density) + opt('spacious','Espacé',v.density) + '</select></label>' +
      '<label class="field"><span class="field-label">Ombres</span><select class="input" id="ap-shadows">' + opt('on','Activées',v.shadows?'on':'off') + opt('off','Désactivées',v.shadows?'on':'off') + '</select></label>' +
      '<label class="field"><span class="field-label">Ambiance immersive</span><select class="input" id="ap-scene">' + Object.entries(scenes).map(([key,def]) => opt(key,def[0],v.scene)).join('') + '</select></label>' +
      '<label class="field"><span class="field-label">Décorations</span><select class="input" id="ap-decorations">' + opt('on','Activées',v.decorations?'on':'off') + opt('off','Désactivées',v.decorations?'on':'off') + '</select></label>' +
      '<label class="field"><span class="field-label">Animations</span><select class="input" id="ap-animations">' + opt('on','Activées',v.animations?'on':'off') + opt('off','Désactivées',v.animations?'on':'off') + '</select></label>' +
      '<label class="field"><span class="field-label">Intensité : <output id="ap-intensity-value">' + v.intensity + '</output> %</span><input type="range" id="ap-intensity" min="0" max="100" value="' + v.intensity + '"></label>' +
      '<label class="field"><span class="field-label">Ambiance selon la saison</span><select class="input" id="ap-seasonal">' + opt('off','Désactivée',v.seasonal?'on':'off') + opt('on','Automatique',v.seasonal?'on':'off') + '</select></label>' +
      '<label class="field"><span class="field-label">Couleurs de l’ambiance</span><select class="input" id="ap-scene-colors">' + opt('on','Utiliser si aucune couleur personnelle',v.sceneColors?'on':'off') + opt('off','Conserver les couleurs du thème',v.sceneColors?'on':'off') + '</select></label>' +
      '<label class="field"><span class="field-label">Couleurs détaillées</span><select class="input" id="ap-details">' + opt('off','Selon le thème',v.details?'on':'off') + opt('on','Personnalisées',v.details?'on':'off') + '</select></label>' +
      '<label class="field"><span class="field-label">Menu</span><input class="input" type="color" id="ap-menu-color" value="'+v.menuColor+'"></label>' +
      '<label class="field"><span class="field-label">Boutons</span><input class="input" type="color" id="ap-button-color" value="'+v.buttonColor+'"></label>' +
      '<label class="field"><span class="field-label">Bordures</span><input class="input" type="color" id="ap-border-color" value="'+v.borderColor+'"></label>' +
      '<label class="field"><span class="field-label">Texte préféré</span><input class="input" type="color" id="ap-text-color" value="'+v.textColor+'"></label>' +
      '<label class="field"><span class="field-label">Opacité des cartes : <output id="ap-opacity-value">'+v.cardOpacity+'</output> %</span><input type="range" id="ap-opacity" min="70" max="100" value="'+v.cardOpacity+'"></label>' +
      [['school','Icône École',v.iconSchool],['work','Icône Travail',v.iconWork],['personal','Icône Personnel',v.iconPersonal]].map(([key,label,selected])=>'<label class="field"><span class="field-label">'+label+'</span><select class="input" id="ap-icon-'+key+'">'+[['school','École'],['briefcase','Travail'],['heart','Cœur'],['book','Livre'],['folder','Dossier'],['star','Étoile'],['target','Objectif'],['calendar','Calendrier']].map(x=>opt(x[0],x[1],selected)).join('')+'</select></label>').join('') +
      '</div><p class="muted small appearance-editor-note">Les couleurs personnalisées s’appliquent aux modes clair et sombre. Lorsque le texte préféré manque de contraste sur les cartes ou les menus, il est ajusté automatiquement.</p>' +
      '<div class="appearance-actions"><button type="button" class="btn btn-soft" id="ap-undo">Annuler la dernière modification</button><button type="button" class="btn btn-ghost" id="ap-reset">Restaurer l’apparence par défaut</button><button type="button" class="btn btn-ghost" id="ap-layout">Organiser les cartes et la navigation</button></div>' +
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
    function save(next, undo, extra) {
      if (undo !== false) previous = { appearance:clone(state), layouts:clone(EP.Store.get().settings.layouts || {}), base:cleanBase(EP.Store.get().settings) };
      state = read(next);
      EP.Store.setSettings(Object.assign({ appearance: state }, extra || {}));
      apply(state);
    }
    function collect() { return clean({ customColors: el('colors').value === 'on', background: el('background').value, surface: el('surface').value, gradient: el('gradient').value === 'on', gradientEnd: el('gradient-end').value, font: el('font').value, fontSize: el('size').value, radius: el('radius').value, density: el('density').value, shadows: el('shadows').value === 'on', scene:el('scene').value, decorations:el('decorations').value==='on', animations:el('animations').value==='on', intensity:el('intensity').value, seasonal:el('seasonal').value==='on', sceneColors:el('scene-colors').value==='on',details:el('details').value==='on',menuColor:el('menu-color').value,buttonColor:el('button-color').value,borderColor:el('border-color').value,textColor:el('text-color').value,cardOpacity:el('opacity').value,backgroundImage:state.values.backgroundImage,iconSchool:el('icon-school').value,iconWork:el('icon-work').value,iconPersonal:el('icon-personal').value }); }
    const ids = ['colors','background','surface','gradient','gradient-end','font','size','radius','density','shadows','scene','decorations','animations','intensity','seasonal','scene-colors','details','menu-color','button-color','border-color','text-color','opacity','icon-school','icon-work','icon-personal'];
    ids.forEach(id => {
      el(id).addEventListener('input', () => { const v = collect(); el('font-value').textContent = v.fontSize; el('radius-value').textContent = v.radius; el('intensity-value').textContent = v.intensity;el('opacity-value').textContent=v.cardOpacity; apply({ values: v }); });
      el(id).addEventListener('change', () => { const next = clone(state); next.values = collect(); next.activeId = ''; save(next); });
    });
    el('image').addEventListener('change', () => {
      const input=el('image'), file=input.files && input.files[0]; if(!file)return;
      if(!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>200000) {input.value='';EP.UI.toast('Choisissez une image PNG, JPEG ou WebP de 200 Ko maximum.',{type:'error'});return;}
      const reader=new FileReader();
      reader.onload=()=>{try{const data=String(reader.result||'');if(!/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(data))throw Error();const id=U.uid('img');localStorage.setItem('efficient-planner:background:'+id,data);const next=clone(state);next.values.backgroundImage=id;next.activeId='';save(next);draw();EP.UI.toast('Image ajoutée sur cet appareil.',{type:'success'});}catch(e){EP.UI.toast('Impossible d’enregistrer cette image sur cet appareil.',{type:'error'});}};
      reader.onerror=()=>EP.UI.toast('Impossible de lire cette image.',{type:'error'});reader.readAsDataURL(file);
    });
    el('remove-image').onclick=()=>{const next=clone(state);next.values.backgroundImage='';next.activeId='';save(next);draw();};
    el('undo').onclick = () => { if (!previous) return EP.UI.toast('Aucune modification à annuler.', {type:'info'}); const undo = previous; previous = {appearance:clone(state),layouts:clone(EP.Store.get().settings.layouts || {}),base:cleanBase(EP.Store.get().settings)}; save(undo.appearance, false, Object.assign({layouts:undo.layouts},undo.base)); draw(); };
    el('layout').onclick = () => EP.Layout.startEditing();
    el('reset').onclick = async () => { if (!(await EP.UI.confirm({title:'Restaurer l’apparence ?',message:'Les réglages visuels actuels seront réinitialisés. Vos profils enregistrés et vos données seront conservés.',confirmLabel:'Restaurer',danger:false}))) return; const next = clone(state); next.values = clean({}); next.activeId = ''; save(next); draw(); };
    const selected = () => state.profiles.find(p => p.id === el('profile').value);
    const requireProfile = () => { const p = selected(); if (!p) EP.UI.toast('Choisissez un profil.', {type:'error'}); return p; };
    const requireName = () => { const name = el('name').value.trim(); if (!name) EP.UI.toast('Entrez un nom de profil.', {type:'error'}); return name; };
    el('save-profile').onclick = () => { const name = requireName(); if (!name) return; if (state.profiles.length >= 30) return EP.UI.toast('Maximum de 30 profils.', {type:'error'}); const next = clone(state); const id = U.uid('appearance'); next.profiles.push({id, name, values: clone(state.values), layouts:clone(EP.Store.get().settings.layouts || {}),base:cleanBase(EP.Store.get().settings)}); next.activeId = id; save(next); draw(); };
    el('load-profile').onclick = () => { const p = requireProfile(); if (!p) return; const next = clone(state); next.values = clone(p.values); next.activeId = p.id; const extra=Object.assign({},p.base || {},p.layouts ? {layouts:clone(p.layouts)} : {}); save(next,true,extra); draw(); };
    el('update-profile').onclick = () => { const p = requireProfile(); if (!p) return; const next = clone(state); const target=next.profiles.find(x => x.id === p.id); target.values = clone(state.values); target.layouts=clone(EP.Store.get().settings.layouts || {});target.base=cleanBase(EP.Store.get().settings); next.activeId = p.id; save(next); draw(); };
    el('rename-profile').onclick = () => { const p = requireProfile(), name = requireName(); if (!p || !name) return; const next = clone(state); next.profiles.find(x => x.id === p.id).name = name; next.activeId = p.id; save(next); draw(); };
    el('delete-profile').onclick = async () => { const p = requireProfile(); if (!p) return; if (!(await EP.UI.confirm({title:'Supprimer ce profil ?',message:'Le profil « ' + p.name + ' » sera supprimé. Votre apparence actuelle restera appliquée.',confirmLabel:'Supprimer'}))) return; const next = clone(state); next.profiles = next.profiles.filter(x => x.id !== p.id); if (next.activeId === p.id) next.activeId = ''; save(next); draw(); };
    el('export-profile').onclick = () => { const p = requireProfile(); if (p) U.download('efficient-planner-profil.json', JSON.stringify({ format:'efficient-planner-appearance', version:1, name:p.name, values:p.values, layouts:p.layouts,base:p.base }, null, 2)); };
    el('import-profile').onclick = () => el('file').click();
    el('file').onchange = async () => { const file = el('file').files[0]; if (!file) return; try { if (file.size > 50000) throw Error(); const data = JSON.parse(await file.text()); if (!data || data.format !== 'efficient-planner-appearance' || data.version !== 1 || typeof data.name !== 'string' || !data.values || typeof data.values !== 'object' || state.profiles.length >= 30) throw Error(); const next = clone(state); const id = U.uid('appearance'); next.profiles.push({id, name:data.name.slice(0,60), values:clean(data.values), layouts:data.layouts && typeof data.layouts === 'object' && !Array.isArray(data.layouts) ? data.layouts : null,base:data.base && typeof data.base==='object' ? cleanBase(data.base) : null}); next.activeId = ''; save(next); draw(); EP.UI.toast('Profil importé. Sélectionnez-le pour l’appliquer.', {type:'success'}); } catch (e) { EP.UI.toast('Ce fichier de profil est invalide ou la limite de 30 profils est atteinte.', {type:'error'}); } };
  }
  EP.Appearance = { apply, html, mount, clean, read };
})();

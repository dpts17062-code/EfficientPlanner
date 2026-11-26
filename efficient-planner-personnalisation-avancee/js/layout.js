/* Disposition des cartes : réglages persistés, poignée tactile et alternatives clavier. */
(function () {
  'use strict';
  const EP = window.EP, U = EP.U, esc = U.esc;
  let editing = false, previous = null;
  const clone = x => JSON.parse(JSON.stringify(x));
  const defaults = {
    dashboard: ['priorities','today','upcoming','deadlines','overdue','school','habits','recent'],
    project: ['tasks','meetings','resources']
  };
  const names = { priorities:'Mes priorités',today:'Aujourd’hui',upcoming:'Les 7 prochains jours',deadlines:'Échéances',overdue:'En retard',school:'Scolaire',habits:'Habitudes',recent:'Récemment terminées',tasks:'Tâches du projet',meetings:'Prochaines rencontres',resources:'Ressources' };
  function validColor(s) { return /^#[0-9a-f]{6}$/i.test(String(s || '')) ? s : ''; }
  function normalize(raw, kind) {
    const ids = defaults[kind];
    const source = raw && Array.isArray(raw.items) ? raw.items : [];
    const found = new Set();
    const items = source.filter(x => x && ids.includes(x.id) && !found.has(x.id) && found.add(x.id)).map(x => ({
      id:x.id, width: U.clamp(Math.round(Number(x.width) || 2), 1, 4), height: U.clamp(Number(x.height) || 0, 0, 800), hidden:x.hidden === true, collapsed:x.collapsed === true, color:validColor(x.color)
    }));
    ids.forEach(id => { if (!found.has(id)) items.push({id, width:kind === 'project' && id === 'tasks' ? 3 : 2, height:0, hidden:false, collapsed:false, color:''}); });
    return { items };
  }
  function allLayouts() { const l = EP.Store.get().settings.layouts; return l && typeof l === 'object' && !Array.isArray(l) ? clone(l) : {}; }
  function applyNavigation() {
    const nav=document.querySelector('.sidebar .nav'); if(!nav)return;
    if(nav._layoutHandler){nav.removeEventListener('click',nav._layoutHandler);nav._layoutHandler=null;}
    const labels=Array.from(nav.querySelectorAll('.nav-label'));
    const links=Array.from(nav.querySelectorAll('.nav-link[data-nav]'));
    if(labels.length<2 || links.length<6)return;
    const defaultsNav=[['dashboard','tasks','calendar'],['school','work','personal']];
    const saved=(allLayouts().navigation || {}).items || [];
    const all=[];
    defaultsNav.forEach(ids=>{const items=Array.isArray(saved)?saved.filter(x=>x&&ids.includes(x.id)):[];const seen=new Set();items.forEach(x=>{if(!seen.has(x.id)){seen.add(x.id);all.push({id:x.id,hidden:x.hidden===true,color:validColor(x.color)});}});ids.forEach(id=>{if(!seen.has(id))all.push({id,hidden:false,color:''});});});
    const byId=Object.fromEntries(links.map(a=>[a.dataset.nav,a]));
    const children=[];
    defaultsNav.forEach((ids,group)=>{
      children.push(labels[group]);
      all.filter(x=>ids.includes(x.id)).forEach(item=>{
        const a=byId[item.id];if(!a)return;
        const wrap=document.createElement('div');wrap.className='nav-custom-item';wrap.dataset.navItem=item.id;
        if(item.color){a.style.color=item.color;a.style.borderLeft='3px solid '+item.color;}else{a.style.removeProperty('color');a.style.removeProperty('border-left');}
        wrap.hidden=item.hidden&&!editing;if(item.hidden&&editing)wrap.classList.add('is-hidden-widget');
        wrap.appendChild(a);
        if(editing){const tools=document.createElement('div');tools.className='nav-custom-tools';tools.innerHTML='<button type="button" draggable="true" data-nav-drag="'+esc(item.id)+'" aria-label="Déplacer '+esc(item.id)+'" title="Maintenir et déplacer">⠿</button><button type="button" data-nav-op="up" aria-label="Monter '+esc(item.id)+'">↑</button><button type="button" data-nav-op="down" aria-label="Descendre '+esc(item.id)+'">↓</button><label title="Couleur de l’onglet"><input type="color" data-nav-op="color" aria-label="Couleur de '+esc(item.id)+'" value="'+(item.color || '#6366f1')+'"></label><button type="button" data-nav-op="reset" title="Couleur par défaut">↺</button><button type="button" data-nav-op="hide">'+(item.hidden?'Afficher':'Masquer')+'</button>';wrap.appendChild(tools);}
        children.push(wrap);
      });
    });
    nav.replaceChildren(...children);
    if(!editing)return;
    function saveNav(items){const all=allLayouts();previous={key:'navigation',layout:clone(all.navigation || {items:[]})};all.navigation={items};EP.Store.setSettings({layouts:all});EP.App.render();}
    nav._layoutHandler=function handler(e){const b=e.target.closest('button[data-nav-op]');if(!b)return;const wrap=b.closest('[data-nav-item]'), i=all.findIndex(x=>x.id===wrap.dataset.navItem), action=b.dataset.navOp, next=clone(all);if(action==='hide')next[i].hidden=!next[i].hidden;else if(action==='reset')next[i].color='';else {const j=i+(action==='up'?-1:1);if(j<0||j>=next.length||!defaultsNav.some(ids=>ids.includes(next[i].id)&&ids.includes(next[j].id)))return;[next[i],next[j]]=[next[j],next[i]];}saveNav(next);};
    nav.addEventListener('click',nav._layoutHandler);
    nav.querySelectorAll('input[data-nav-op=color]').forEach(input=>input.addEventListener('change',()=>{const next=clone(all),item=next.find(x=>x.id===input.closest('[data-nav-item]').dataset.navItem);item.color=validColor(input.value);saveNav(next);}));
    let navDragged='';
    function moveNav(from,to,after){if(from===to||!defaultsNav.some(ids=>ids.includes(from)&&ids.includes(to)))return;const next=clone(all),index=next.findIndex(x=>x.id===from);if(index<0)return;const item=next.splice(index,1)[0],target=next.findIndex(x=>x.id===to);if(target<0)return;next.splice(target+(after?1:0),0,item);saveNav(next);}
    nav.querySelectorAll('[data-nav-drag]').forEach(handle=>{
      handle.addEventListener('dragstart',e=>{navDragged=handle.dataset.navDrag;e.dataTransfer.setData('text/plain',navDragged);});
      handle.addEventListener('dragend',()=>{navDragged='';});
      let timer=null,moving=false;
      handle.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const id=e.pointerId;timer=setTimeout(()=>{moving=true;navDragged=handle.dataset.navDrag;handle.setPointerCapture(id);},350);});
      handle.addEventListener('pointermove',e=>{if(moving)e.preventDefault();});
      handle.addEventListener('pointerup',e=>{clearTimeout(timer);if(!moving)return;moving=false;const target=document.elementFromPoint(e.clientX,e.clientY),wrap=target&&target.closest('[data-nav-item]');if(wrap)moveNav(navDragged,wrap.dataset.navItem,false);navDragged='';});
      handle.addEventListener('pointercancel',()=>{clearTimeout(timer);moving=false;navDragged='';});
    });
    nav.querySelectorAll('[data-nav-item]').forEach(wrap=>{
      wrap.addEventListener('dragover',e=>{if(navDragged)e.preventDefault();});
      wrap.addEventListener('drop',e=>{if(!navDragged)return;e.preventDefault();const rect=wrap.getBoundingClientRect();moveNav(navDragged,wrap.dataset.navItem,e.clientY>rect.top+rect.height/2);navDragged='';});
    });
  }
  function applyColor(node, color) {
    if (!color) return;
    const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));
    const l=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    const ink=(l+.05)/.05>=1.05/(l+.05)?'#000000':'#ffffff';
    node.style.setProperty('--surface', color);
    node.style.setProperty('--appearance-card-bg', color);
    node.style.setProperty('--text', ink);
    node.style.setProperty('--text-2', ink);
    node.style.setProperty('--text-3', ink);
  }
  function mount(route) {
    applyNavigation();
    const kind = route[0] === 'dashboard' ? 'dashboard' : route[0] === 'work' && route[1] === 'project' && route[2] ? 'project' : null;
    if (!kind) return;
    const key = kind === 'project' ? 'project:' + route[2] : 'dashboard';
    const host = document.querySelector(kind === 'dashboard' ? '.dashboard .dash-layout' : '.project-page .split-grid');
    if (!host) return;
    const cards = kind === 'dashboard' ? Array.from(host.querySelectorAll(':scope > .dash-main > .card, :scope > .dash-side > .card')) : Array.from(host.querySelectorAll(':scope > .card, :scope > .split-side > .card'));
    if (cards.length !== defaults[kind].length) return;
    const cardById = Object.fromEntries(defaults[kind].map((id,i) => [id,cards[i]]));
    let layouts = allLayouts(), layout = normalize(layouts[key], kind);
    const toolbar = document.createElement('div'); toolbar.className = 'layout-toolbar';
    toolbar.innerHTML = '<button type="button" class="btn btn-soft" data-layout-edit>' + (editing ? '✓ Verrouiller la disposition' : 'Personnaliser la disposition') + '</button>' +
      (editing ? '<span class="muted small">Déplacez les poignées, ajustez les dimensions et affichez ou masquez les cartes et les onglets.</span><button type="button" class="btn btn-ghost" data-layout-undo>Annuler</button><button type="button" class="btn btn-ghost" data-layout-reset>Réinitialiser les cartes</button><button type="button" class="btn btn-ghost" data-nav-reset>Réinitialiser la navigation</button>' : '');
    host.before(toolbar);
    const grid = document.createElement('div'); grid.className = 'layout-grid' + (editing ? ' is-editing' : '');
    layout.items.forEach(item => {
      const wrap = document.createElement('div'); wrap.className = 'layout-item' + (item.hidden ? ' is-hidden-widget' : '') + (item.collapsed ? ' is-collapsed-widget' : '');
      wrap.dataset.widget = item.id; wrap.style.setProperty('--widget-width', item.width); if (item.height) wrap.style.setProperty('--widget-height', item.height + 'px');
      if (item.hidden && !editing) wrap.hidden = true;
      const card = cardById[item.id]; applyColor(card,item.color);
      if (editing) {
        const controls = document.createElement('div'); controls.className='layout-controls';
        controls.innerHTML='<button type="button" class="layout-drag" draggable="true" title="Maintenir et déplacer" aria-label="Déplacer ' + esc(names[item.id]) + '">⠿</button>' +
          '<span class="layout-name">' + esc(names[item.id]) + '</span>' +
          '<button type="button" data-layout="up" title="Déplacer avant" aria-label="Déplacer ' + esc(names[item.id]) + ' avant">↑</button>' +
          '<button type="button" data-layout="down" title="Déplacer après" aria-label="Déplacer ' + esc(names[item.id]) + ' après">↓</button>' +
          '<label>Largeur <select data-layout="width" aria-label="Largeur : ' + esc(names[item.id]) + '">' + [1,2,3,4].map(n=>'<option value="'+n+'"'+(item.width===n?' selected':'')+'>'+n+'/4</option>').join('') + '</select></label>' +
          '<label>Hauteur <input type="number" data-layout="height" min="0" max="800" step="20" value="' + item.height + '" aria-label="Hauteur minimale en pixels : ' + esc(names[item.id]) + '" title="0 = automatique"></label>' +
          '<label title="Couleur de la carte">Couleur <input type="color" data-layout="color" value="' + (item.color || '#ffffff') + '" aria-label="Couleur : ' + esc(names[item.id]) + '"></label>' +
          '<button type="button" data-layout="clear-color" title="Couleur par défaut">↺</button>' +
          '<button type="button" data-layout="collapse">' + (item.collapsed ? 'Agrandir' : 'Réduire') + '</button>' +
          '<button type="button" data-layout="visibility">' + (item.hidden ? 'Afficher' : 'Masquer') + '</button>';
        wrap.appendChild(controls);
      }
      wrap.appendChild(card);
      if (editing) { const handle=document.createElement('button'); handle.type='button'; handle.className='layout-resize'; handle.setAttribute('aria-label','Redimensionner ' + names[item.id]); handle.title='Tirer pour redimensionner'; handle.textContent='◢'; wrap.appendChild(handle); }
      grid.appendChild(wrap);
    });
    host.replaceWith(grid);
    function save(next) {
      previous = {key, layout:clone(layout)};
      const all = allLayouts(); all[key] = next; EP.Store.setSettings({layouts:all});
    }
    toolbar.querySelector('[data-layout-edit]').onclick = () => { editing = !editing; EP.App.render(); };
    if (!editing) return;
    toolbar.querySelector('[data-layout-undo]').onclick = () => { if (!previous || (previous.key !== key && previous.key !== 'navigation')) return EP.UI.toast('Aucune modification à annuler.', {type:'info'}); const restore=previous.layout, restoreKey=previous.key; previous=null; const all=allLayouts(); all[restoreKey]=restore; EP.Store.setSettings({layouts:all}); };
    toolbar.querySelector('[data-nav-reset]').onclick = async () => { if (!(await EP.UI.confirm({title:'Réinitialiser la navigation ?',message:'Les onglets reprendront leur ordre et leurs couleurs par défaut.',confirmLabel:'Réinitialiser',danger:false}))) return; const all=allLayouts();previous={key:'navigation',layout:clone(all.navigation || {items:[]})};delete all.navigation;EP.Store.setSettings({layouts:all}); };
    toolbar.querySelector('[data-layout-reset]').onclick = async () => { if (!(await EP.UI.confirm({title:'Réinitialiser la disposition ?',message:'Les cartes reprendront leur disposition initiale. Vos tâches et autres données seront conservées.',confirmLabel:'Réinitialiser',danger:false}))) return; save(normalize(null,kind)); };
    function move(fromId, toId, after) {
      const next=clone(layout), from=next.items.findIndex(x=>x.id===fromId), to=next.items.findIndex(x=>x.id===toId);
      if(from<0 || to<0 || from===to) return;
      const item=next.items.splice(from,1)[0], pos=next.items.findIndex(x=>x.id===toId);
      next.items.splice(pos+(after?1:0),0,item); save(next);
    }
    grid.addEventListener('click', e => {
      const control=e.target.closest('[data-layout]'); if(!control || control.tagName !== 'BUTTON') return;
      const wrap=control.closest('[data-widget]'), id=wrap.dataset.widget, action=control.dataset.layout;
      const i=layout.items.findIndex(x=>x.id===id), next=clone(layout), item=next.items[i];
      if(action==='up' || action==='down') { const j=i+(action==='up'?-1:1); if(j>=0 && j<layout.items.length) move(id,layout.items[j].id,j>i); return; }
      if(action==='visibility') item.hidden=!item.hidden;
      if(action==='collapse') item.collapsed=!item.collapsed;
      if(action==='clear-color') item.color='';
      save(next);
    });
    grid.addEventListener('change', e => {
      const control=e.target.closest('[data-layout]'); if(!control || control.tagName==='BUTTON') return;
      const id=control.closest('[data-widget]').dataset.widget, next=clone(layout), item=next.items.find(x=>x.id===id);
      if(control.dataset.layout==='width') item.width=U.clamp(Number(control.value)||2,1,4);
      if(control.dataset.layout==='height') item.height=U.clamp(Number(control.value)||0,0,800);
      if(control.dataset.layout==='color') item.color=validColor(control.value);
      save(next);
    });
    let dragged='';
    grid.querySelectorAll('.layout-resize').forEach(handle => {
      let start=null;
      handle.addEventListener('pointerdown', e => { const wrap=handle.closest('[data-widget]'), rect=wrap.getBoundingClientRect(); start={id:wrap.dataset.widget,x:e.clientX,y:e.clientY,width:rect.width,height:rect.height}; handle.setPointerCapture(e.pointerId); e.preventDefault(); });
      handle.addEventListener('pointermove', e => { if(!start)return; const wrap=handle.closest('[data-widget]'); const columns=innerWidth<=760?1:4, unit=grid.getBoundingClientRect().width/columns; const width=U.clamp(Math.round((start.width+e.clientX-start.x)/unit),1,columns); wrap.style.setProperty('--widget-width',width); wrap.style.setProperty('--widget-height',U.clamp(Math.round(start.height+e.clientY-start.y),0,800)+'px'); });
      handle.addEventListener('pointerup', e => { if(!start)return; const next=clone(layout), item=next.items.find(x=>x.id===start.id), columns=innerWidth<=760?1:4, unit=grid.getBoundingClientRect().width/columns; if(columns>1)item.width=U.clamp(Math.round((start.width+e.clientX-start.x)/unit),1,4); item.height=U.clamp(Math.round(start.height+e.clientY-start.y),0,800); start=null; save(next); });
      handle.addEventListener('pointercancel', () => {start=null; EP.App.render();});
    });
    grid.querySelectorAll('.layout-drag').forEach(handle => {
      handle.addEventListener('dragstart', e => { dragged=handle.closest('[data-widget]').dataset.widget; e.dataTransfer.setData('text/plain',dragged); e.dataTransfer.effectAllowed='move'; });
      handle.addEventListener('dragend', () => { dragged=''; });
      let pressTimer=null, moving=false;
      handle.addEventListener('pointerdown', e => { if(e.pointerType==='mouse') return; const pointer=e.pointerId; pressTimer=setTimeout(()=>{moving=true;dragged=handle.closest('[data-widget]').dataset.widget;handle.setPointerCapture(pointer);handle.classList.add('is-moving');},350); });
      handle.addEventListener('pointermove', e => { if(!moving) return; e.preventDefault(); const target=document.elementFromPoint(e.clientX,e.clientY); grid.querySelectorAll('.layout-drop-target').forEach(x=>x.classList.remove('layout-drop-target')); const wrap=target && target.closest('[data-widget]'); if(wrap) wrap.classList.add('layout-drop-target'); });
      const finish=e=>{ clearTimeout(pressTimer); if(!moving) return; moving=false;handle.classList.remove('is-moving');const target=document.elementFromPoint(e.clientX,e.clientY), wrap=target&&target.closest('[data-widget]'); if(wrap) move(dragged,wrap.dataset.widget,false);dragged=''; };
      handle.addEventListener('pointerup',finish); handle.addEventListener('pointercancel',()=>{clearTimeout(pressTimer);moving=false;dragged='';});
    });
    grid.querySelectorAll('[data-widget]').forEach(wrap => {
      wrap.addEventListener('dragover', e => {if(dragged){e.preventDefault();e.dataTransfer.dropEffect='move';}});
      wrap.addEventListener('drop',e=>{if(!dragged)return;e.preventDefault();const r=wrap.getBoundingClientRect();move(dragged,wrap.dataset.widget,e.clientY>r.top+r.height/2);dragged='';});
    });
  }
  EP.Layout = { mount, normalize, startEditing:()=>{editing=true;EP.App.go('#/dashboard');EP.App.render();} };
})();

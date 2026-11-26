/* Efficient Planner — espace travail et projets */
(function () {
  'use strict';
  const EP = window.EP;
  const U = EP.U;
  const Store = EP.Store;
  const Select = EP.Select;
  const UI = EP.UI;
  const S = EP.Views.shared;
  const esc = U.esc;
  const Views = EP.Views;

  function workState() {
    if (!EP.ui.work) EP.ui.work = { tab: 'projects', project: 'all', status: 'open' };
    return EP.ui.work;
  }

  function workTasks() {
    return Store.get().tasks.filter((t) => t.category === 'work' && !t.archived);
  }

  function projectStatusChip(status) {
    const labels = { active: 'En cours', paused: 'En pause', done: 'Terminé' };
    return '<span class="chip project-status status-' + esc(status) + '"><span class="chip-dot"></span>' + esc(labels[status] || 'Projet') + '</span>';
  }

  function projectCard(project) {
    const stats = Select.projectStats(project.id);
    const late = stats.overdue > 0;
    return '<a class="project-card" href="#/work/project/' + esc(project.id) + '" style="--c:' + esc(project.color || '#0ea5e9') + '">' +
      '<div class="project-card-head">' + projectStatusChip(project.status) +
        '<span class="project-due' + (late ? ' is-overdue' : '') + '">' + UI.icon('calendar', 13) + (project.due ? U.fmtDate(project.due, { day: 'numeric', month: 'short' }) : 'Sans échéance') + '</span>' +
      '</div>' +
      '<h3>' + UI.icon(['folder','briefcase','school','book','star','heart','target','calendar'].includes(project.projectIcon) ? project.projectIcon : 'folder', 16) + ' ' + esc(project.name) + '</h3>' +
      '<p class="project-desc">' + esc(project.description || 'Aucune description.') + '</p>' +
      '<div class="project-progress-label"><span>Progression</span><strong>' + stats.progress + ' %</strong></div>' +
      UI.progressBar(stats.progress, { color: project.color || '#0ea5e9' }) +
      '<div class="project-foot">' +
        '<span>' + stats.open + ' tâche' + (stats.open > 1 ? 's' : '') + ' ouverte' + (stats.open > 1 ? 's' : '') + '</span>' +
        '<span>' + stats.done + ' / ' + stats.total + ' terminées</span>' +
      '</div>' +
    '</a>';
  }

  function projectPage(id) {
    const project = Store.find('projects', id);
    if (!project) {
      return {
        title: 'Projet introuvable',
        html: '<div class="view-inner"><section class="card">' + UI.empty('folder', 'Projet introuvable', 'Ce projet a peut-être été supprimé.', '<a class="btn btn-primary" href="#/work">Retour au travail</a>') + '</section></div>'
      };
    }
    const stats = Select.projectStats(project.id);
    const tasks = Store.get().tasks.filter((t) => t.projectId === project.id);
    const sortMode = project.taskSort || 'manual';
    const taskView = ['list','grid','kanban','calendar'].includes(project.taskView) ? project.taskView : 'list';
    const groups = Array.isArray(project.taskGroups) ? project.taskGroups.filter(g=>g && g.id && g.name) : [];
    const order = (a, b) => {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      const manual = (Number.isFinite(a.manualOrder) ? a.manualOrder : Number.MAX_SAFE_INTEGER) - (Number.isFinite(b.manualOrder) ? b.manualOrder : Number.MAX_SAFE_INTEGER);
      if (sortMode === 'priority') return Store.priority(b.priority).rank - Store.priority(a.priority).rank || manual;
      if (sortMode === 'due') return String(a.due || '9999').localeCompare(String(b.due || '9999')) || manual;
      if (sortMode === 'status') return String(a.status || '').localeCompare(String(b.status || '')) || manual;
      if (sortMode === 'created') return String(a.createdAt || '').localeCompare(String(b.createdAt || '')) || manual;
      return manual;
    };
    const orderedTasks = tasks.slice().sort(order);
    function taskItem(t) {
      const i=orderedTasks.findIndex(x=>x.id===t.id);
      const color=/^#[0-9a-f]{6}$/i.test(t.taskColor || '') ? t.taskColor : '';
      return '<div class="project-task-sort-row" data-project-task="' + esc(t.id) + '"' + (color ? ' style="border-left:4px solid ' + esc(color) + '"' : '') + '><div class="project-task-content">' +
        '<div class="project-task-tools">' +
        (sortMode === 'manual' ? '<button type="button" class="icon-btn icon-btn-sm" draggable="true" data-project-drag="' + esc(t.id) + '" aria-label="Déplacer ' + esc(t.title) + '" title="Glisser pour déplacer">⋮⋮</button><button type="button" class="icon-btn icon-btn-sm" data-project-move="-1" data-task-id="' + esc(t.id) + '" aria-label="Monter ' + esc(t.title) + '"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" class="icon-btn icon-btn-sm" data-project-move="1" data-task-id="' + esc(t.id) + '" aria-label="Descendre ' + esc(t.title) + '"' + (i === orderedTasks.length - 1 ? ' disabled' : '') + '>↓</button>' : '') +
        '<button type="button" class="btn btn-ghost btn-sm" data-task-pin="' + esc(t.id) + '" aria-pressed="' + (!!t.pinned) + '">' + (t.pinned ? '📌 Épinglée' : 'Épingler') + '</button>' +
        '<label class="small">Groupe <select class="input" data-task-group="' + esc(t.id) + '"><option value="">Sans groupe</option>' + groups.map(g => '<option value="' + esc(g.id) + '"' + (g.id === t.groupId ? ' selected' : '') + '>' + esc((g.parentId && groups.find(p=>p.id===g.parentId) ? groups.find(p=>p.id===g.parentId).name + ' / ' : '') + g.name) + '</option>').join('') + '</select></label>' +
        '<label class="small">Couleur <input type="color" data-task-color="' + esc(t.id) + '" value="' + (color || '#0ea5e9') + '" aria-label="Couleur de ' + esc(t.title) + '"></label>' +
        '<label class="small">Icône <select class="input" data-task-icon="' + esc(t.id) + '">' + [['','Aucune'],['flag','Drapeau'],['star','Étoile'],['briefcase','Travail'],['book','Livre'],['heart','Cœur'],['calendar','Calendrier'],['target','Objectif']].map(x=>'<option value="'+x[0]+'"'+((t.taskIcon || '')===x[0]?' selected':'')+'>'+x[1]+'</option>').join('') + '</select></label>' +
        (taskView === 'kanban' ? '<label class="small">Statut <select class="input" data-task-status="' + esc(t.id) + '">' + Object.values(Store.STATUSES).map(s=>'<option value="'+s.key+'"'+(s.key===t.status?' selected':'')+'>'+esc(s.label)+'</option>').join('') + '</select></label>' : '') +
        '</div>' + UI.taskRow(t) + '</div></div>';
    }
    function taskContent() {
      if (taskView === 'calendar') {
        if (!EP.ui.projectCalendar) EP.ui.projectCalendar={};
        const cursor=U.parseDate(EP.ui.projectCalendar[project.id]) || new Date();
        const days=U.monthGrid(cursor.getFullYear(),cursor.getMonth(),Store.get().settings.weekStartsOn);
        return '<div class="project-calendar"><div class="project-calendar-nav"><button type="button" class="btn btn-ghost btn-sm" data-project-month="-1" aria-label="Mois précédent">←</button><strong>'+esc(U.fmtMonthYear(cursor))+'</strong><button type="button" class="btn btn-ghost btn-sm" data-project-month="1" aria-label="Mois suivant">→</button></div><div class="project-calendar-days">' + Array.from({length:7},(_,i)=>'<strong>'+esc(U.weekdayName((Store.get().settings.weekStartsOn+i)%7,true))+'</strong>').join('') + days.map(day=>'<div class="project-calendar-day'+(day.getMonth()!==cursor.getMonth()?' is-other':'')+'"><span>'+day.getDate()+'</span>'+orderedTasks.filter(t=>t.due&&U.sameDay(t.due,day)).map(t=>UI.eventChip(Object.assign({},t,{source:'task',start:t.due,end:t.due,allDay:true}),{showTime:false})).join('')+'</div>').join('')+'</div></div>';
      }
      if (taskView === 'kanban') return '<div class="project-kanban">' + Object.values(Store.STATUSES).map(s => '<section class="kanban-column" data-kanban-status="' + s.key + '"><h3>' + esc(s.label) + ' <span>' + orderedTasks.filter(t=>t.status===s.key).length + '</span></h3>' + orderedTasks.filter(t=>t.status===s.key).map(taskItem).join('') + '</section>').join('') + '</div>';
      if (!groups.length) return '<div class="task-list' + (taskView === 'grid' ? ' project-task-grid' : '') + '">' + orderedTasks.map(taskItem).join('') + '</div>';
      const sections=[{id:'',name:'Sans groupe'}].concat(groups);
      return sections.map(g=>{const items=orderedTasks.filter(t=>(t.groupId || '')===g.id || (!g.id && t.groupId && !groups.some(x=>x.id===t.groupId)));if(!items.length && !g.id)return '';const parent=g.parentId && groups.find(p=>p.id===g.parentId);return '<section class="project-task-group"><h3>' + esc((parent ? parent.name + ' / ' : '') + g.name) + '</h3><div class="task-list' + (taskView === 'grid' ? ' project-task-grid' : '') + '">' + items.map(taskItem).join('') + '</div></section>';}).join('');
    }
    const open = tasks.filter((t) => t.status !== 'done');
    const done = tasks.filter((t) => t.status === 'done');
    const now = new Date();
    const meetings = Select.eventsInRange(now, U.addDays(now, 45), { categories: { work: true }, includeSchedules: false })
      .filter((o) => o.projectId === project.id);

    const hero = '<section class="project-hero" style="--c:' + esc(project.color || '#0ea5e9') + '">' +
      '<div class="project-hero-main">' +
        '<a class="back-link" href="#/work">' + UI.icon('arrow-left', 15) + ' Travail</a>' +
        '<div class="project-title-row">' + projectStatusChip(project.status) +
          '<span class="project-due' + (stats.overdue ? ' is-overdue' : '') + '">' + UI.icon('calendar', 13) + (project.due ? 'Échéance ' + U.fmtDate(project.due, { day: 'numeric', month: 'long' }) : 'Sans échéance') + '</span>' +
        '</div>' +
        '<h1>' + UI.icon(['folder','briefcase','school','book','star','heart','target','calendar'].includes(project.projectIcon) ? project.projectIcon : 'folder', 22) + ' ' + esc(project.name) + '</h1>' +
        '<p class="project-hero-desc">' + esc(project.description || 'Aucune description pour ce projet.') + '</p>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="task:new" data-cat="work" data-project="' + esc(project.id) + '">' + UI.icon('plus', 15) + ' Nouvelle tâche</button>' +
          '<button type="button" class="btn btn-soft btn-sm" data-action="project:edit" data-id="' + esc(project.id) + '">' + UI.icon('pencil', 15) + ' Modifier</button>' +
        '</div>' +
      '</div>' +
      '<div class="project-hero-side">' +
        UI.ring(stats.progress, { label: 'Progression', color: project.color || '#0ea5e9' }) +
        '<div class="project-hero-stats">' +
          '<div><strong>' + open.length + '</strong><span>ouvertes</span></div>' +
          '<div><strong>' + done.length + '</strong><span>terminées</span></div>' +
          '<div><strong>' + stats.overdue + '</strong><span>en retard</span></div>' +
        '</div>' +
      '</div>' +
    '</section>';

    const content = '<div class="split-grid split-wide">' +
      '<section class="card">' +
        '<div class="card-head"><div><h2>Tâches du projet</h2><p>Les étapes concrètes pour faire avancer le projet.</p></div>' +
          '<button type="button" class="btn btn-soft btn-sm" data-action="task:new" data-cat="work" data-project="' + esc(project.id) + '">' + UI.icon('plus', 15) + ' Tâche</button></div>' +
        '<label class="field project-sort"><span class="field-label">Trier les tâches</span><select class="input" id="project-task-sort">' + [['manual','Ordre manuel'],['priority','Priorité'],['due','Échéance'],['status','Statut'],['created','Création']].map(x => '<option value="' + x[0] + '"' + (sortMode === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
        '<div class="project-view-controls"><label>Vue <select class="input" id="project-task-view">' + [['list','Liste'],['grid','Grille'],['kanban','Kanban'],['calendar','Calendrier']].map(x=>'<option value="'+x[0]+'"'+(taskView===x[0]?' selected':'')+'>'+x[1]+'</option>').join('') + '</select></label><button type="button" class="btn btn-soft btn-sm" id="project-add-group">+ Groupe ou sous-groupe</button>' + (groups.length ? '<label>Gérer <select class="input" id="project-manage-group">' + groups.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.name)+'</option>').join('') + '</select></label><button type="button" class="btn btn-ghost btn-sm" id="project-rename-group">Renommer</button><button type="button" class="btn btn-ghost btn-sm" id="project-delete-group">Supprimer le groupe</button>' : '') + '</div>' +
        (tasks.length ? taskContent() :
          UI.empty('tasks', 'Aucune tâche dans ce projet', 'Décomposez le projet en tâches pour suivre sa progression.', '<button type="button" class="btn btn-primary" data-action="task:new" data-cat="work" data-project="' + esc(project.id) + '">Créer une tâche</button>')) +
      '</section>' +
      '<aside class="split-side">' +
        '<section class="card">' +
          '<div class="card-head"><div><h2>Prochaines rencontres</h2><p>Réunions et rendez-vous liés au projet.</p></div></div>' +
          (meetings.length ? '<div class="agenda-list">' + meetings.slice(0, 5).map((o) => S.agendaRow(o)).join('') + '</div>' : '<div class="quiet-empty">' + UI.icon('calendar', 18) + '<span>Aucune rencontre planifiée.</span></div>') +
        '</section>' +
        '<section class="card">' +
          '<div class="card-head"><div><h2>Ressources</h2><p>Liens et notes techniques.</p></div></div>' +
          ((project.links && project.links.length) ? '<div class="resource-list">' + project.links.map((l) =>
            '<a class="resource-row" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + UI.icon('link', 16) + '<span>' + esc(l.label) + '</span>' + UI.icon('external', 14) + '</a>').join('') + '</div>' : '') +
          (project.notes ? '<div class="note-body">' + esc(project.notes).replace(/\n/g, '<br>') + '</div>' : '') +
          (!(project.links && project.links.length) && !project.notes ? '<div class="quiet-empty">' + UI.icon('link', 18) + '<span>Ajoutez des liens ou des notes au projet.</span></div>' : '') +
        '</section>' +
      '</aside>' +
    '</div>';

    return {
      title: project.name,
      html: '<div class="view-inner project-page">' + hero + content + '</div>',
      mount: function () {
        const sort = document.getElementById('project-task-sort');
        if (sort) sort.addEventListener('change', () => Store.put('projects', project.id, { taskSort: sort.value }));
        const view=document.getElementById('project-task-view');
        if(view)view.addEventListener('change',()=>Store.put('projects',project.id,{taskView:view.value}));
        U.qsa('[data-project-month]').forEach(btn=>btn.addEventListener('click',()=>{const current=U.parseDate(EP.ui.projectCalendar[project.id]) || new Date();EP.ui.projectCalendar[project.id]=U.toISO(U.addMonths(U.startOfMonth(current),Number(btn.dataset.projectMonth)));EP.App.render();}));
        const groupButton=document.getElementById('project-add-group');
        if(groupButton)groupButton.addEventListener('click',()=>UI.modal({title:'Nouveau groupe',body:UI.field('Nom du groupe','<input class="input" name="name" maxlength="60" required autofocus>') + UI.field('Groupe parent','<select class="input" name="parent"><option value="">Aucun</option>' + groups.filter(g=>!g.parentId).map(g=>'<option value="'+esc(g.id)+'">'+esc(g.name)+'</option>').join('') + '</select>'),submitLabel:'Créer',onSubmit:form=>{const name=form.elements.name.value.trim();if(!name){UI.toast('Entrez un nom.',{type:'error'});return false;}const next=groups.slice();next.push({id:U.uid('group'),name:name,parentId:form.elements.parent.value || null});Store.put('projects',project.id,{taskGroups:next});return true;}}));
        const groupSelect=document.getElementById('project-manage-group'), renameGroup=document.getElementById('project-rename-group'), deleteGroup=document.getElementById('project-delete-group');
        if(renameGroup)renameGroup.addEventListener('click',()=>{const selected=groups.find(g=>g.id===groupSelect.value);if(!selected)return;UI.modal({title:'Renommer le groupe',body:UI.field('Nom','<input class="input" name="name" maxlength="60" value="'+esc(selected.name)+'" autofocus>'),submitLabel:'Enregistrer',onSubmit:form=>{const name=form.elements.name.value.trim();if(!name){UI.toast('Entrez un nom.',{type:'error'});return false;}Store.put('projects',project.id,{taskGroups:groups.map(g=>g.id===selected.id?Object.assign({},g,{name}):g)});return true;}});});
        if(deleteGroup)deleteGroup.addEventListener('click',async()=>{const selected=groups.find(g=>g.id===groupSelect.value);if(!selected)return;const ok=await UI.confirm({title:'Supprimer le groupe ?',message:'Les tâches seront conservées et déplacées dans le groupe parent ou dans « Sans groupe ». Les sous-groupes deviendront des groupes principaux.',confirmLabel:'Supprimer',danger:false});if(!ok)return;project.taskGroups=groups.filter(g=>g.id!==selected.id).map(g=>g.parentId===selected.id?Object.assign({},g,{parentId:null}):g);Store.get().tasks.forEach(t=>{if(t.projectId===project.id&&t.groupId===selected.id)t.groupId=selected.parentId || null;});Store.commit('project:remove-group');});
        U.qsa('[data-task-pin]').forEach(btn=>btn.addEventListener('click',()=>{const t=Store.find('tasks',btn.dataset.taskPin);if(t)Store.put('tasks',t.id,{pinned:!t.pinned});}));
        U.qsa('[data-task-group]').forEach(select=>select.addEventListener('change',()=>Store.put('tasks',select.dataset.taskGroup,{groupId:select.value || null})));
        U.qsa('[data-task-color]').forEach(input=>input.addEventListener('change',()=>Store.put('tasks',input.dataset.taskColor,{taskColor:input.value})));
        U.qsa('[data-task-icon]').forEach(select=>select.addEventListener('change',()=>Store.put('tasks',select.dataset.taskIcon,{taskIcon:select.value || null})));
        U.qsa('[data-task-status]').forEach(select=>select.addEventListener('change',()=>Store.put('tasks',select.dataset.taskStatus,{status:select.value})));
        function move(id, target, after) {
          const all = Store.get().tasks.filter(t => t.projectId === project.id).slice().sort((a,b) => (Number.isFinite(a.manualOrder) ? a.manualOrder : Number.MAX_SAFE_INTEGER) - (Number.isFinite(b.manualOrder) ? b.manualOrder : Number.MAX_SAFE_INTEGER));
          const from = all.findIndex(t => t.id === id), to = all.findIndex(t => t.id === target);
          if (from < 0 || to < 0 || from === to) return;
          const moved = all.splice(from, 1)[0];
          const position = all.findIndex(t => t.id === target);
          all.splice(position + (after ? 1 : 0), 0, moved);
          all.forEach((t, i) => { t.manualOrder = i; });
          Store.commit('reorder:tasks');
        }
        U.qsa('[data-project-move]').forEach(btn => btn.addEventListener('click', () => {
          const from = orderedTasks.findIndex(t => t.id === btn.dataset.taskId), target = from + Number(btn.dataset.projectMove);
          if (from >= 0 && target >= 0 && target < orderedTasks.length) move(btn.dataset.taskId, orderedTasks[target].id, target > from);
        }));
        let dragged = null;
        U.qsa('[data-project-drag]').forEach(btn => {
          btn.addEventListener('dragstart', e => { dragged = btn.dataset.projectDrag; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragged); });
          btn.addEventListener('dragend', () => { dragged = null; });
        });
        U.qsa('[data-project-task]').forEach(row => {
          row.addEventListener('dragover', e => { if (dragged) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } });
          row.addEventListener('drop', e => { if (!dragged) return; e.preventDefault(); e.stopPropagation(); const column=row.closest('[data-kanban-status]'); const task=Store.find('tasks',dragged); if(column && task && task.status!==column.dataset.kanbanStatus){const id=dragged;dragged=null;Store.put('tasks',id,{status:column.dataset.kanbanStatus});return;} const rect = row.getBoundingClientRect(); move(dragged, row.dataset.projectTask, e.clientY > rect.top + rect.height / 2); dragged = null; });
        });
        U.qsa('[data-kanban-status]').forEach(column=>{
          column.addEventListener('dragover',e=>{if(dragged){e.preventDefault();e.dataTransfer.dropEffect='move';}});
          column.addEventListener('drop',e=>{if(!dragged)return;e.preventDefault();const id=dragged;dragged=null;Store.put('tasks',id,{status:column.dataset.kanbanStatus});});
        });
      }
    };
  }

  Views.work = function (route) {
    if (route && route[0] === 'project') return projectPage(route[1]);
    const state = workState();
    const tasks = workTasks();
    const projects = Store.get().projects.slice().sort((a,b)=>(Number.isFinite(a.manualOrder)?a.manualOrder:Number.MAX_SAFE_INTEGER)-(Number.isFinite(b.manualOrder)?b.manualOrder:Number.MAX_SAFE_INTEGER));
    const open = tasks.filter((t) => t.status !== 'done');
    const late = open.filter((t) => t.due && U.parseDate(t.due) < new Date());
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const doneMonth = tasks.filter((t) => t.status === 'done' && t.completedAt && U.parseDate(t.completedAt) >= monthStart);
    const now = new Date();
    const meetings = Select.eventsInRange(now, U.addDays(now, 30), { categories: { work: true }, includeSchedules: false });
    const activeProjects = projects.filter((p) => p.status === 'active');

    const tabs = '<div class="tabs">' +
      [['projects', 'Projets', 'folder'], ['tasks', 'Tâches', 'tasks'], ['meetings', 'Réunions', 'calendar']].map((t) =>
        '<button type="button" class="tab' + (state.tab === t[0] ? ' is-active' : '') + '" data-action="work:tab" data-tab="' + t[0] + '">' +
          UI.icon(t[2], 15) + t[1] + '<span class="tab-count">' + (t[0] === 'projects' ? activeProjects.length : t[0] === 'tasks' ? open.length : meetings.length) + '</span>' +
        '</button>').join('') + '</div>';

    let content = '';
    if (state.tab === 'projects') {
      content = '<div class="project-grid">' + projects.map((p,i) => '<div class="project-sort-card" data-project-order="'+esc(p.id)+'"><div class="project-sort-controls"><button type="button" class="icon-btn icon-btn-sm" draggable="true" data-project-order-drag="'+esc(p.id)+'" aria-label="Déplacer le projet '+esc(p.name)+'">⠿</button><button type="button" class="icon-btn icon-btn-sm" data-project-order-move="-1" data-id="'+esc(p.id)+'" aria-label="Reculer '+esc(p.name)+'"'+(i===0?' disabled':'')+'>←</button><button type="button" class="icon-btn icon-btn-sm" data-project-order-move="1" data-id="'+esc(p.id)+'" aria-label="Avancer '+esc(p.name)+'"'+(i===projects.length-1?' disabled':'')+'>→</button></div>' + projectCard(p) + '</div>').join('') +
        '<button type="button" class="project-card project-add" data-action="project:new">' +
          '<span class="project-add-icon">' + UI.icon('plus', 22) + '</span><strong>Nouveau projet</strong><span>Regroupez tâches, échéances et rencontres.</span>' +
        '</button>' +
      '</div>';
      if (!projects.length) {
        content = '<section class="card">' + UI.empty('folder', 'Aucun projet', 'Créez un projet pour organiser vos tâches professionnelles et suivre leur progression.', '<button type="button" class="btn btn-primary" data-action="project:new">Créer un projet</button>') + '</section>';
      }
    } else if (state.tab === 'tasks') {
      let list = tasks;
      if (state.status === 'open') list = list.filter((t) => t.status !== 'done');
      else if (state.status === 'done') list = list.filter((t) => t.status === 'done');
      if (state.project !== 'all') list = list.filter((t) => t.projectId === state.project);
      list = U.sortBy(list, (t) => (t.due ? U.parseDate(t.due) : null));
      content = '<section class="card">' +
        '<div class="card-head"><div><h2>Tâches professionnelles</h2><p>Un flux unique, organisé par projet et par échéance.</p></div>' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="task:new" data-cat="work">' + UI.icon('plus', 15) + ' Nouvelle tâche</button></div>' +
        '<div class="filter-row inline-filters">' +
          '<label class="filter-select"><span>Projet</span><select id="work-project-filter"><option value="all">Tous</option>' +
            projects.map((p) => '<option value="' + esc(p.id) + '"' + (state.project === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('') +
          '</select></label>' +
          '<label class="filter-select"><span>Statut</span><select id="work-status-filter">' +
            [['open', 'Ouvertes'], ['done', 'Terminées'], ['all', 'Toutes']].map((s) => '<option value="' + s[0] + '"' + (state.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>').join('') +
          '</select></label>' +
          '<span class="result-count">' + list.length + ' tâche' + (list.length > 1 ? 's' : '') + '</span>' +
        '</div>' +
        (list.length ? '<div class="task-list">' + list.map((t) => UI.taskRow(t)).join('') + '</div>' :
          UI.empty('tasks', 'Aucune tâche dans ce filtre', 'Modifiez les filtres ou créez une nouvelle tâche professionnelle.', '<button type="button" class="btn btn-primary" data-action="task:new" data-cat="work">Nouvelle tâche</button>')) +
      '</section>';
    } else {
      content = '<section class="card">' +
        '<div class="card-head"><div><h2>Réunions et rendez-vous</h2><p>Les 30 prochains jours de votre agenda professionnel.</p></div>' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="event:new" data-cat="work">' + UI.icon('plus', 15) + ' Nouvel événement</button></div>' +
        (meetings.length ? '<div class="agenda-list">' + meetings.map((o) => S.agendaRow(o, { showCat: false })).join('') + '</div>' :
          '<div class="quiet-empty">' + UI.icon('calendar', 18) + '<span>Aucune réunion planifiée dans les 30 prochains jours.</span></div>') +
      '</section>';
    }

    return {
      title: 'Travail',
      html: '<div class="view-inner work-view">' +
        '<div class="page-head">' +
          '<div><p class="eyebrow">Professionnel</p><h1>Travail</h1><p class="page-sub">Projets, tâches et réunions au même endroit.</p></div>' +
          '<div class="page-actions"><button type="button" class="btn btn-soft" data-action="project:new">' + UI.icon('folder', 16) + ' Nouveau projet</button>' +
          '<button type="button" class="btn btn-primary" data-action="task:new" data-cat="work">' + UI.icon('plus', 16) + ' Nouvelle tâche</button></div>' +
        '</div>' +
        '<div class="stat-grid">' +
          UI.statCard({ icon: 'folder', color: Store.catColor('work'), label: 'Projets actifs', value: activeProjects.length, sub: projects.length + ' projet' + (projects.length > 1 ? 's' : '') + ' au total' }) +
          UI.statCard({ icon: 'tasks', color: 'var(--accent)', label: 'Tâches ouvertes', value: open.length, sub: tasks.filter((t) => t.priority === 'urgent').length + ' urgente' + (tasks.filter((t) => t.priority === 'urgent').length > 1 ? 's' : '') }) +
          UI.statCard({ icon: 'alert', color: late.length ? 'var(--danger)' : 'var(--success)', label: 'En retard', value: late.length, sub: late.length ? 'À traiter en priorité' : 'Aucun retard' }) +
          UI.statCard({ icon: 'award', color: 'var(--success)', label: 'Terminées ce mois', value: doneMonth.length, sub: 'Tâches professionnelles' }) +
        '</div>' +
        tabs + content +
      '</div>',
      mount: function () {
        function reorderProject(id,target,after){ const ordered=projects.slice(),from=ordered.findIndex(p=>p.id===id);if(from<0||id===target)return;const item=ordered.splice(from,1)[0],to=ordered.findIndex(p=>p.id===target);if(to<0)return;ordered.splice(to+(after?1:0),0,item);ordered.forEach((p,i)=>{p.manualOrder=i;});Store.commit('reorder:projects'); }
        U.qsa('[data-project-order-move]').forEach(btn=>btn.addEventListener('click',()=>{const i=projects.findIndex(p=>p.id===btn.dataset.id),j=i+Number(btn.dataset.projectOrderMove);if(i>=0&&j>=0&&j<projects.length)reorderProject(btn.dataset.id,projects[j].id,j>i);}));
        let draggedProject='';
        U.qsa('[data-project-order-drag]').forEach(btn=>{btn.addEventListener('dragstart',e=>{draggedProject=btn.dataset.projectOrderDrag;e.dataTransfer.setData('text/plain',draggedProject);});btn.addEventListener('dragend',()=>{draggedProject='';});});
        U.qsa('[data-project-order]').forEach(card=>{card.addEventListener('dragover',e=>{if(draggedProject)e.preventDefault();});card.addEventListener('drop',e=>{if(!draggedProject)return;e.preventDefault();const rect=card.getBoundingClientRect();reorderProject(draggedProject,card.dataset.projectOrder,e.clientX>rect.left+rect.width/2);draggedProject='';});});
        const p = document.getElementById('work-project-filter');
        if (p) p.addEventListener('change', () => { state.project = p.value; EP.App.render(); });
        const s = document.getElementById('work-status-filter');
        if (s) s.addEventListener('change', () => { state.status = s.value; EP.App.render(); });
      }
    };
  };
})();

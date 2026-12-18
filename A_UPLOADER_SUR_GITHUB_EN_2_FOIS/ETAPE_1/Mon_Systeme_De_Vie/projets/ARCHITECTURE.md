# Projets de Vie & Workflows — Architecture (module `LP`)

Module 100 % vanilla JS (aucune dépendance), chargé par `00_TABLEAU_DE_BORD.html` **après** `app.js`.
Tout vit dans l'espace de noms global `window.LP`. Chaque fichier est une IIFE `(function(){ 'use strict'; const LP = window.LP = window.LP || {}; ... })();`.
Langue de l'UI : **français soigné**. Thème : sombre « Bugatti Chiron Luxury » (navy profond, accents cyan/or). Préfixe CSS : `lp-`.

## Fichiers (ordre de chargement)

| # | Fichier | Rôle | Auteur |
|---|---------|------|--------|
| 1 | `lp-core.js` | utilitaires, bus d'événements, constantes, icônes, modèle de données, `Store`, `Graph`, `History`, `Storage` | lead |
| 2 | `lp-kit.js` + `lp-kit.css` | `LP.ui` : toast, modal, confirm, prompt, menu contextuel, champs de formulaire, ring de progression | lead |
| 3 | `lp-templates.js` | `LP.Templates` : modèles de workflow prêts à l'emploi | agent templates |
| 4 | `lp-engine.js` | `LP.Engine` : calcul d'avancement, déblocage, prochain meilleur nœud, goulots, coach, simulation/runner | agent engine |
| 5 | `lp-agenda.js` | `LP.Agenda` : adaptateur Agenda (lecture/écriture), sync bidirectionnelle, créneaux libres | agent agenda |
| 6 | `lp-agenda-view.js` + `lp-agenda-view.css` | `LP.AgendaView` : panneau « Agenda du projet », dialogue de planification | agent agenda |
| 7 | `lp-canvas.js` + `lp-canvas.css` | `LP.Canvas` : canvas n8n (pan/zoom/minimap/câbles Bézier/sélection/undo) | agent canvas |
| 8 | `lp-inspector.js` + `lp-inspector.css` | `LP.Inspector` : tiroir d'inspection d'un nœud (formulaires par type) | agent inspector |
| 9 | `lp-shell.js` + `lp-shell.css` | `LP.Shell` : barre d'outils, rail projets, vues, stratégie, focus, simulation, import/export, montage | agent shell |

Règle : un module n'appelle les modules **suivants** qu'à l'exécution (jamais au chargement) et toujours via `LP.X && LP.X.fn(...)` quand c'est optionnel.

## Intégration avec l'application hôte (`app.js`)

* `appData` (variable globale `let`, accessible comme identifiant nu `appData`) contient `projects[]` (liste historique : `id,title,description,objective,vision,pillar,pillarLabel,deadline,priority,workflows[]`).
  **On étend ces mêmes objets** (pas de second store) : le reste de l'app lit `appData.projects.length` et le chatbot lit `p.progress`.
* Persistance : `saveToStorage()` (fonction globale, debouncée) — ne jamais l'appeler en rafale ; passer par `LP.Storage.save()`.
* Agenda : événements `{id, time:'09h00'|'09h00 - 10h30', title, desc, done, attachment, notificationEve, lpLink?}` dans :
  * aujourd'hui : `appData.schedule` (= `appData.days[today].schedule`, même tableau) ; `appData.currentDate` = date « du jour » (peut être simulée) ;
  * demain : `appData.tomorrowSchedule` (+ `appData.tomorrowPrepared = true`) ;
  * autre jour : `appData.days[date].schedule` (créer via `getDayData(date)` global) ;
  * archives : `appData.history[date].schedule` (copies profondes, lecture seule pour nous).
  Aides globales de l'hôte : `getDayData(iso)`, `peekDayData(iso)`, `getNextDateString(iso)`, `getPreviousDateString(iso)`, `parseDateParts(iso)`, `formatDateFR(iso)`, `sortScheduleBlocks`, `logActivity(cat,title,details)`, `renderRealityAgenda()`, `renderCockpit()`, `renderExecutionSchedule()`, `openGcalDayDetail(iso)`, `selectRealitySpecificDate(iso)`, `switchTab(tabId, forceRender)`, `escapeHtml`.
  Toujours tester `typeof fn === 'function'` avant appel.
* Le champ `lpLink: {projectId, nodeId, slotId}` posé sur un événement le relie à un nœud. La sync est **bidirectionnelle** : `LP.Agenda.installHooks()` enveloppe `window.saveToStorage` (garde anti-réentrance !) pour relancer `LP.Agenda.syncFromAgenda()` (debounce 250 ms) à chaque modification de l'agenda par l'hôte.
* Montage : la div `#lpRoot` (dans `#tab-projects`) ; `LP.Shell` surcharge `window.renderProjects = () => LP.Shell.render()` et `window.openNewProjectModal = () => LP.Shell.openNewProject()`.

## Modèle de données

```js
Project = {
  id,                 // legacy: nombre ; nouveau: 'lp_xxxxxxxx'  (toujours comparer avec String(a)===String(b))
  title, vision, objective, description,      // fiche stratégique (dans CET ordre à l'écran)
  pillar, pillarLabel, deadline /*YYYY-MM-DD ou ''*/, priority /*1..n (ordre)*/,
  color /*hex*/, icon /*emoji*/, archived:false, createdAt, updatedAt, templateId:null,
  progress: 0..100,                 // avancement global (miroir lu par le chatbot)
  progressMode: 'auto'|'manual', manualProgress: 0..100,
  workflows: [{id,title,done}],     // miroir legacy des nœuds `action` (maintenu par Engine.syncLegacyWorkflows)
  graph: { nodes: Node[], edges: Edge[], viewport:{x,y,zoom} },
  metrics: { streak:0, bestStreak:0, lastExecutionDate:'', reached:[25,50], history:[{date,progress}], completions:[{nodeId,date}] },
  settings: { autoCompleteFromAgenda:true, showVisionReminder:true, snap:true, grid:24 },
  lpVersion: 1
}
Node = {
  id, type: 'trigger'|'action'|'gate'|'loop'|'blocker'|'outcome',
  title, note, x, y,                 // coordonnées monde (coin haut-gauche)
  status: 'pending'|'active'|'blocked'|'done'|'scheduled',   // statut STOCKÉ (le statut EFFECTIF est calculé par Engine)
  weight: 1..100, durationMin, priority:'low'|'normal'|'high'|'critical', dueDate:'' ,
  checklist:[{id,text,done}], doneAt:null|ISO, createdAt, updatedAt,
  schedule: { slots:[ Slot ] },
  data: { ... selon type, voir LP.defaultNodeData(type) ... }
}
Slot = { id, eventId, date:'YYYY-MM-DD', start:'09h00', end:'10h30'|'', recurrence:null|{kind:'daily'|'weekly'|'monthly', interval:1, daysOfWeek:[1..7 (1=lundi)], count:null|n, until:null|'YYYY-MM-DD'}, groupId /*série*/, state:'planned'|'done'|'missed'|'moved', createdAt, snapshot:{title,desc} }
Edge = { id, from, fromPort:'out'|'yes'|'no', to, toPort:'in', label:'' }
```
Ports : `trigger` → sortie `out` seulement ; `action|loop|blocker|outcome` → entrée `in` + sortie `out` (outcome : entrée seulement en pratique mais sortie autorisée) ; `gate` → entrée `in` + sorties `yes` / `no`.
Taille d'un nœud : largeur `LP.NODE_W` (252) ; hauteur mesurée dans le DOM (≥ `LP.NODE_MIN_H`).

## API publiques (contrat)

### lp-core.js (déjà écrit — LIRE le fichier)
`LP.util`, `LP.bus`, `LP.EV` (noms d'événements), `LP.NODE_TYPES`, `LP.STATUS`, `LP.STATUS_META`, `LP.PRIORITY_META`, `LP.PILLARS`, `LP.ICONS`/`LP.icon(name,opts)`, `LP.defaultNodeData(type)`, `LP.makeNode(type, partial)`, `LP.makeEdge(...)`, `LP.makeProject(partial)`, `LP.Graph.*`, `LP.History.*`, `LP.Store.*`, `LP.Storage.*`.

### lp-kit.js (déjà écrit — LIRE le fichier)
`LP.ui.toast(msg,{type,duration,icon,action})`, `LP.ui.openModal({title,subtitle,body,footer,width,onClose,className})`, `LP.ui.confirm(msg,opts)`, `LP.ui.prompt(msg,opts)`, `LP.ui.contextMenu(items,x,y)`, `LP.ui.field(...)`, `LP.ui.ring(pct,{size,stroke,color})`, `LP.ui.progressBar(pct,opts)`, `LP.ui.chip(text,opts)`, `LP.ui.tooltip` (attribut `data-lp-tip`), `LP.ui.celebrate(level,{title,message})`.

### lp-templates.js
```
LP.Templates.list() -> [{id,title,subtitle,icon,color,description,nodeCount,tags[]}]
LP.Templates.build(id, {offsetX=0, offsetY=0}) -> { meta:{title,vision,objective,description,pillar,pillarLabel,color,icon,deadlineDays}, graph:{nodes:Node[],edges:Edge[]} }   // ids neufs (LP.util.uid), nœuds complets via LP.makeNode
LP.Templates.blank() -> même forme avec un seul nœud trigger
```
Minimum 5 modèles complets et réalistes : `launch` (Lancement d'un projet / produit), `learning` (Système d'apprentissage & compétences), `health` (Routine de transformation & santé), `finance` (Plan d'action financier), `relations` (Relations & famille). Chaque modèle : 12-20 nœuds couvrant les 6 types, branches (gate yes/no), boucles, blocages/mitigations, résultats KPI, durées/poids/checklists/priorités réalistes, textes français complets.

### lp-engine.js
```
LP.Engine.analyze(project) -> {
  progress:{ global, workflows, agenda /*null si aucun créneau*/, velocity },     // 0..100
  breakdown:{ nodesTotal, nodesDone, nodesSkipped, weightDone, weightTotal, slotsPlanned, slotsDone, slotsMissed, slotsUpcoming, loopAdherence /*0..100|null*/, kpiAvg /*0..100|null*/ },
  nodeStates:{ [nodeId]:{ stored, effective:'pending'|'active'|'blocked'|'done'|'scheduled'|'skipped', unlocked:boolean, blockedBy:[nodeId], reason:'', depth, weightShare /*0..100 du projet*/, contribution /*0..100 déjà acquis*/, progress /*0..1*/, nextSlot:{date,start}|null, overdue:boolean } },
  nextBest:{ nodeId, score, reasons:[string] } | null,
  ranking:[{nodeId,score}],
  bottlenecks:[{ id, type:'blocked'|'unscheduled'|'overdue'|'missed'|'stalled'|'risk'|'gate', nodeId, severity:1..3, message, suggestions:[{label, action:'schedule'|'resolve'|'mitigate'|'decide'|'reprioritize'|'open', payload:{} }] }],
  streak:{ current, best, lastDate, week:[{date,count}] /*7 derniers jours*/ },
  milestones:{ reached:[25,...], next:75|null, justReached:null|25|50|75|100 },
  forecast:{ estimatedDate:'YYYY-MM-DD'|'', daysLeft:number|null, onTrack:boolean|null, remainingMinutes, requiredPerWeek, actualPerWeek },
  coach:{ headline, message, tone:'calm'|'push'|'celebrate', vision, objective }
}
LP.Engine.recompute(project, {silent}) -> analysis      // met à jour project.progress, metrics, miroir legacy ; ÉMET LP.EV.PROGRESS_CHANGED si changement ; détecte jalons 25/50/75/100 → LP.EV.MILESTONE
LP.Engine.getNodeState(project, nodeId) -> nodeStates[nodeId] (utilise un cache par version de projet)
LP.Engine.completeNode(projectId, nodeId, {via:'workflow'|'agenda'|'focus', decision}) -> {ok, reason?}   // refuse si verrouillé ; pose status done + doneAt ; propage ; marque créneaux 'done' + event.done=true dans l'Agenda ; Store.commit
LP.Engine.reopenNode(projectId, nodeId) -> {ok}
LP.Engine.setGateDecision(projectId, nodeId, 'yes'|'no'|null)
LP.Engine.setBlockerResolved(projectId, nodeId, bool)
LP.Engine.tickLoop(projectId, nodeId, dateISO?, bool=true)            // cadence exécutée ce jour
LP.Engine.toggleChecklistItem(projectId, nodeId, itemId)
LP.Engine.updateKpi(projectId, nodeId, current)
LP.Engine.visionReminderFor(project, nodeId) -> string          // phrase courte reliant le nœud à la Vision/Objectif
LP.Engine.simulate(project, {strategy:'next-best'|'topological', startDate}) -> { steps:[{index,nodeId,title,type,startDate,endDate,cumulativeMinutes,progressAfter,branch:null|'yes'|'no',note}], finalProgress, finishDate, totalMinutes, skipped:[nodeId] }   // lecture seule
LP.Engine.createRunner(projectId) -> { steps, index, current(), canNext(), next(), prev(), reset(), applyCurrent() /*Engine.completeNode réel*/, onChange(fn), destroy() }
LP.Engine.recomputeAll()
```
Sémantique : un nœud est **déverrouillé** si TOUS ses prédécesseurs (arêtes entrantes actives) sont `done` (ou `skipped` hors branche). `gate` : décision `yes`/`no` (manuelle ou auto si `data.criteria` tous cochés en mode `all` / un seul en `any`) ; la branche non choisie (et tout ce qui n'est joignable que par elle) est `skipped` (exclue du total de poids). `blocker` non résolu et déverrouillé ⇒ effectif `blocked` et verrouille ses successeurs ; résolu ⇒ `done`. `loop` : progression `doneCount/targetCount` (si `targetCount>0`) ; si `targetCount==0` boucle continue exclue du total mais comptée dans `loopAdherence`. `outcome` : progression partielle `kpiCurrent/kpiTarget` ; `done` si atteint ou terminé manuellement. `trigger` : `done` manuel (bouton « Lancer / Jalon atteint »). Un nœud avec `slots` : `progress = max(checklistRatio*0.9, slotsDone/slotsTotal*0.9)` tant que non `done`. `status` stocké `scheduled` ⇒ effectif `scheduled` s'il a ≥1 créneau `planned` futur.
Avancement global : `workflows = Σ(weight·progress)/Σ(weight)` sur nœuds non `skipped` et non « boucle continue » ; mode `manual` ⇒ `manualProgress`. `agenda` = fiabilité d'exécution (créneaux terminés / créneaux passés) mêlée à la couverture ; `velocity` = score 0-100 (nœuds finis par semaine vs rythme requis).

### lp-agenda.js
```
LP.Agenda.listAllEvents() -> [{event, date, source:'today'|'tomorrow'|'day'|'history', container}]   // dédupliqué par id
LP.Agenda.findEvent(eventId) -> {event,date,source,container}|null
LP.Agenda.findLinked(projectId, nodeId?) -> [{event,date,...}]
LP.Agenda.createEvent({projectId,nodeId,slotId,title,date,start,end,desc}) -> eventId
LP.Agenda.updateEvent(eventId, {title,desc,date,start,end,done}) -> boolean   // gère le déplacement entre conteneurs
LP.Agenda.deleteEvent(eventId) -> boolean
LP.Agenda.setEventDone(eventId, bool) -> boolean
LP.Agenda.scheduleNode(projectId, nodeId, {date,start,end,recurrence,desc}) -> {ok, slots:[Slot], created:n}   // génère les occurrences (horizon 90 jours / count), pose node.schedule, status 'scheduled' si 'pending'
LP.Agenda.unscheduleNode(projectId, nodeId, slotId?) -> n            // supprime un créneau ou toute la série (groupId) ou tous
LP.Agenda.rescheduleSlot(projectId,nodeId,slotId,{date,start,end}) -> boolean
LP.Agenda.syncFromAgenda({silent}) -> {changes:[{type:'done'|'undone'|'moved'|'deleted'|'missed', projectId,nodeId,slotId, from?, to?}]}   // agenda → projets ; met à jour slots/nœuds (auto-complétion si settings.autoCompleteFromAgenda) puis Store.commit + toasts discrets ; émet LP.EV.AGENDA_SYNCED
LP.Agenda.pushNode(projectId,nodeId)       // projet → agenda : renomme/retime/coche les événements d'un nœud
LP.Agenda.pushProject(projectId)
LP.Agenda.reconcileAfterHistory(projectId) // après undo/redo : recrée les événements manquants, supprime les orphelins
LP.Agenda.removeProjectEvents(projectId)   // suppression de projet
LP.Agenda.suggestFreeSlot(durationMin, {fromDate,preferredStart='09h00',daysAhead=14,dayStart='07h00',dayEnd='21h00',skipWeekends=false,exclude=[]}) -> {date,start,end}|null
LP.Agenda.suggestSlots(durationMin, n=3, opts) -> [{date,start,end,label}]
LP.Agenda.getProjectAgenda(projectId) -> { slots:[{slot,nodeId,nodeTitle,nodeType,event|null,date,state}], upcoming, past, unplanned:[{nodeId,title,durationMin,suggestion}], stats:{planned,done,missed,upcoming,reliability} }
LP.Agenda.openAt(dateISO, mode='day'|'month')   // bascule vers l'onglet Agenda centré sur la date
LP.Agenda.installHooks()                         // wrap saveToStorage + écoute des événements bus (nodes supprimés, titre modifié, graph undo/redo)
LP.Agenda.today() -> 'YYYY-MM-DD' (appData.currentDate)
```
### lp-agenda-view.js
```
LP.AgendaView.render(container, project, {compact:false}) -> {refresh(), destroy()}     // panneau « Agenda du Projet » (créneaux liés, créneaux à planifier avec suggestions, stats, bouton « Ouvrir dans l'Agenda »)
LP.AgendaView.openScheduleDialog(projectId, nodeId, {slotId?}) -> Promise<bool>          // modale : date, début, fin/durée, récurrence, suggestions de créneaux libres, aperçu des conflits
LP.AgendaView.openBatchPlanner(projectId)                                                // planifie en lot les prochaines étapes non planifiées
```
### lp-canvas.js
```
const cv = LP.Canvas.create(containerEl, {projectId, readOnly:false}) ; cv.destroy()
cv.load(projectId) ; cv.refresh()                          // diff-rendu depuis le Store
cv.select(ids,{additive}) ; cv.getSelection() ; cv.clearSelection() ; cv.selectAll()
cv.zoomTo(z,{cx,cy}) ; cv.zoomIn() ; cv.zoomOut() ; cv.getZoom() ; cv.fit({padding:60}) ; cv.center() ; cv.panTo(x,y) ; cv.resetView()
cv.addNodeAtCenter(type) -> node ; cv.addNodeAt(type,wx,wy) -> node
cv.duplicateSelection() ; cv.deleteSelection() ; cv.autoLayout() ; cv.alignSelection('left'|'top'|...)
cv.toggleMinimap(bool?) ; cv.toggleGrid(bool?) ; cv.toggleSnap(bool?) ; cv.setMode('select'|'pan')
cv.focusNode(id,{zoom,pulse}) ; cv.highlightNode(id) ; cv.setExecutionState({[nodeId]:{state:'idle'|'running'|'done'|'skipped'|'error'}}) ; cv.clearExecutionState()
cv.undo() ; cv.redo()
cv.on(evt,fn) -> off      // 'select'(ids) 'open'(nodeId) 'contextmenu'({nodeId,x,y}) 'viewport'({x,y,zoom}) 'connect'(edge) 'change'(reason)
cv.el   // racine DOM
```
Le canvas lit les états effectifs via `LP.Engine.analyze(project).nodeStates` (si Engine absent : repli sur `node.status`). Zoom 0.25 → 2. Raccourcis (si le canvas est visible et que le focus n'est pas dans un champ) : `Espace` (maintenu : panoramique), `+`/`-` (zoom), `0` (ajuster), `Suppr`/`Backspace`, `Ctrl+Z`, `Ctrl+Y`/`Ctrl+Shift+Z`, `Ctrl+D`, `Ctrl+A`, flèches (déplacement). `Échap` est géré par le Shell.
### lp-inspector.js
```
const ins = LP.Inspector.mount(containerEl)   // tiroir droit
ins.show(projectId, nodeIds[])  // 0 = état vide/aide, 1 = formulaire du nœud, n = actions groupées
ins.hide() ; ins.isOpen() ; ins.refresh() ; ins.destroy()
```
Modifie uniquement via `LP.Store.updateNode` / `LP.Engine.*` / `LP.AgendaView.openScheduleDialog`.
### lp-shell.js
```
LP.Shell.render()                    // monte si besoin puis rafraîchit
LP.Shell.openNewProject({templateId?})
LP.Shell.setView('canvas'|'strategy'|'agenda'|'split')
LP.Shell.selectProject(id)
LP.Shell.openTemplates() ; LP.Shell.openImportExport() ; LP.Shell.startFocus(nodeId?) ; LP.Shell.startSimulation()
```
## Événements du bus (`LP.EV`)
`PROJECTS_CHANGED:'projects:changed'` {reason} · `PROJECT_CHANGED:'project:changed'` {projectId,reason} · `PROJECT_SELECTED:'project:selected'` {projectId} · `GRAPH_CHANGED:'graph:changed'` {projectId,reason ('add-node','remove-nodes','edge','move','undo','redo','template',...)} · `NODE_CHANGED:'node:changed'` {projectId,nodeId,patch,reason} · `NODES_REMOVED:'nodes:removed'` {projectId,nodes:Node[]} · `SELECTION:'selection:changed'` {projectId,nodeIds} · `VIEW_CHANGED:'view:changed'` {view} · `PROGRESS_CHANGED:'progress:changed'` {projectId,progress,previous,analysis} · `MILESTONE:'milestone:reached'` {projectId,level} · `AGENDA_SYNCED:'agenda:synced'` {changes} · `NODE_COMPLETED:'node:completed'` {projectId,nodeId,via} · `HISTORY:'history:changed'` {projectId,canUndo,canRedo}

## Conventions de qualité (obligatoires)
* **Zéro stub** : aucun `TODO`, aucun placeholder, aucun bouton sans action. Tout est câblé.
* Échapper tout texte utilisateur injecté en HTML (`LP.util.esc`). Pas de `innerHTML` avec données non échappées.
* Performance : rendu différentiel, `requestAnimationFrame` pour le glisser, aucun `backdrop-filter`, aucun `transition: all`.
* Accessibilité : `aria-label` sur les boutons-icônes, focus visible, contrastes AA sur fond sombre.
* Les fichiers JS doivent passer `node --check`. Pas de modules ES (`import`/`export`) : scripts classiques.
* CSS : toutes les classes préfixées `lp-` ; variables `--lp-*` définies par `lp-kit.css` sur `.lp-root` (voir ce fichier).

## Addenda au contrat (précisions décisives)

* **`node.doneVia`** : `''|'workflow'|'agenda'|'focus'` — posé par `Engine.completeNode`, effacé par `Engine.reopenNode`. L'Agenda ne ré-ouvre automatiquement un nœud (créneau décoché) que si `doneVia === 'agenda'`.
* **`Engine.completeNode(projectId, nodeId, {via, decision, force})`** : `force:true` ignore le verrouillage (utilisé par la sync Agenda : un événement coché prouve que c'est fait).
* **Store.updateNode(projectId,nodeId,patch,opts)** : `opts.record=false` pour ne pas créer d'étape d'historique, `opts.coalesceKey` pour fusionner les frappes, `opts.noEngine=true` pour sauter le recalcul. Le patch accepte `data` (fusion superficielle dans `node.data`), `schedule`, `checklist`, `status`, `weight`, `durationMin`, `priority`, `dueDate`, `title`, `note`, `doneAt`, `doneVia`, `x`, `y`.
* **Historique** : `LP.History.record(projectId,label)` AVANT la mutation ; le glisser du canvas appelle `record` une fois puis `Store.moveNodes(projectId, moves, {record:false})`. Undo/redo émettent `GRAPH_CHANGED` avec `reason:'undo'|'redo'` (l'Agenda appelle alors `reconcileAfterHistory`).
* **Contrôles flottants du canvas** : le canvas possède lui-même sa barre flottante (sélection/main, zoom −/%/+, ajuster, centrer, annuler/rétablir, grille, magnétisme, minimap, disposition auto). Le Shell ne les duplique pas.
* **Ports visuels** : entrée à gauche (50 % de la hauteur), sortie à droite ; `gate` : `yes` à 36 %, `no` à 72 % (`LP.Graph.PORT_RATIO`). Survol d'un port de sortie : bouton « + » qui ouvre le menu de types et crée un nœud connecté ; lâcher un câble dans le vide ouvre le même menu.
* **Texte UI** : tutoiement évité, vouvoiement/impersonnel (« Planifier dans l’Agenda », « Prochain meilleur nœud », « Mode Focus »…).
* **Écrire les gros fichiers en plusieurs `write_file` (premier appel = création, suivants = `Append:true`)**, puis `node --check`.

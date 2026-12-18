(function lifePlanner() {
    'use strict';
    const LP = window.LP;
    const { esc, uid, todayISO, isISO } = LP.util;
    const icon = (name, size = 18) => LP.icon(name, { size });
    const fold = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const intents = {
        goal: {
            name: 'Partir d’un objectif', icon: 'target', color: '#60d9fa',
            help: 'Définissez le résultat à atteindre et les étapes pour y arriver.',
            question: 'Que voulez-vous accomplir ?', example: 'Courir 5 km sans m’arrêter',
            lead: 'Quelle première action pouvez-vous faire cette semaine ?',
            action: 'Marcher et courir pendant 15 minutes', finish: 'Je cours 5 km en continu',
            suggestion: 'Faire un premier essai et noter mon point de départ'
        },
        problem: {
            name: 'Résoudre un problème', icon: 'search', color: '#fcb780',
            help: 'Distinguez les faits des causes possibles, puis testez une solution.',
            question: 'Quel problème observez-vous ?', example: 'Je rends mes dossiers en retard',
            lead: 'Quel test permettrait de vérifier cette cause ?',
            action: 'Bloquer une heure le matin pendant trois jours', finish: 'Deux dossiers livrés à temps',
            suggestion: 'Observer le prochain incident et noter ce qui le précède'
        },
        choice: {
            name: 'Prendre une décision', icon: 'branch', color: '#c4a4ff',
            help: 'Comparez deux options avec un critère clair et prévoyez les deux suites.',
            question: 'Quel choix devez-vous faire ?', example: 'Me former en ligne ou en présentiel ?',
            lead: 'Comment vérifier votre critère ?', action: 'Comparer les deux emplois du temps',
            finish: 'Inscription confirmée', suggestion: 'Vérifier le critère pour chacune des deux options'
        },
        strategy: {
            name: 'Construire une stratégie', icon: 'compass', color: '#63e2ba',
            help: 'Choisissez une approche, vos moyens et une solution de repli.',
            question: 'Quel changement visez-vous ?', example: 'Changer de métier cette année',
            lead: 'Comment essayer cette approche à petite échelle ?', action: 'Contacter deux personnes du métier',
            finish: 'Une immersion de trois jours obtenue', suggestion: 'Tester mon approche sur un cas concret'
        },
        routine: {
            name: 'Organiser une routine', icon: 'repeat', color: '#f4cd75',
            help: 'Fixez un rythme réaliste et faites le point après quelques répétitions.',
            question: 'Quelle routine souhaitez-vous installer ?', example: 'Lire plus régulièrement',
            lead: 'Quel geste allez-vous répéter ?', action: 'Lire dix pages après le dîner',
            finish: 'Un livre terminé', suggestion: ''
        },
        blank: {
            name: 'Tableau vierge', icon: 'plus', color: '#acbdd9',
            help: 'Partez de zéro et créez vos propres cartes, dans l’ordre qui vous convient.',
            question: 'Comment voulez-vous appeler ce tableau ?', example: 'Mon prochain voyage'
        }
    };
    const needs = {
        jalons: ['Le projet me paraît trop grand', 'Découpez le projet en jalons pour voir ce qui est déjà fait.'],
        matrice_ie: ['Je ne sais pas quoi faire en premier', 'Comparez le bénéfice et l’effort de votre première action.'],
        risque: ['J’ai peur de rencontrer un obstacle', 'Évaluez le risque et prévoyez comment le réduire.'],
        timeblock: ['Je manque de temps', 'Identifiez un créneau réaliste avant de le réserver dans l’agenda.'],
        plan_b: ['Je n’ai pas de solution de repli', 'Prévoyez une alternative et décidez quand y recourir.'],
        revue_mensuelle: ['J’ai du mal à garder le cap', 'Faites le point chaque mois et ajustez votre méthode.']
    };
    const modeButton = ([key, item]) => `<button type="button" class="pg-mode" data-mode="${key}" style="--tone:${item.color}">
        <span class="pg-icon">${icon(item.icon,22)}</span><strong>${item.name}</strong>
        <span>${item.help}</span><i>${icon('arrow-right',17)}</i></button>`;
    function home(stage, options) {
        const projects = LP.Store.all({ archived: false }).slice().sort((a,b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
        stage.innerHTML = `<div class="pg-home"><div class="pg-inner">
            <div class="pg-heading"><div><div class="pg-kicker">${icon('layers',16)} Projets de vie & workflows</div>
            <h2>Par où commencer ?</h2><p>Choisissez un point de départ. Vous pourrez ajuster chaque carte avant de créer le tableau.</p></div>
            <button type="button" class="pg-btn" data-import>${icon('upload',16)} Importer</button></div>
            <div class="pg-modes">${Object.entries(intents).map(modeButton).join('')}</div>
            <div class="pg-line"><h3>Ouvrir un projet <small>${projects.length}</small></h3>
            ${projects.length ? '<input type="search" aria-label="Rechercher un projet" placeholder="Rechercher un projet…">' : ''}
            <button type="button" data-templates class="pg-btn">${icon('template',15)} Modèles de projets</button></div>
            <div class="pg-recents"></div>
            <button type="button" class="pg-text" data-act="rail-toggle">${icon('folder',15)} Gérer les projets et les archives</button>
        </div></div>`;
        const filter = stage.querySelector('input');
        function list() {
            const query = fold(filter?.value.trim());
            const hits = projects.filter(p => fold([p.title,p.objective,p.pillarLabel].join(' ')).includes(query));
            stage.querySelector('.pg-recents').innerHTML = hits.map(p => `<button type="button" data-resume="${esc(p.id)}">
                <span>${esc(p.icon || '◇')}</span><strong>${esc(p.title)}</strong><small>${esc(p.pillarLabel)}</small>
                <progress value="${Number(p.progress)||0}" max="100"></progress><b>${Math.round(p.progress||0)} %</b>${icon('arrow-right',16)}</button>`).join('') ||
                `<p>${projects.length ? 'Aucun résultat. Essayez un autre mot.' : 'Vos projets apparaîtront ici. Pour démarrer, choisissez une option ci-dessus ou importez une sauvegarde.'}</p>`;
        }
        list();
        filter?.addEventListener('input',list);
        stage.querySelector('.pg-inner').addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b) return;
            if (b.dataset.resume) options.resume(b.dataset.resume);
            if (b.dataset.mode) options.create({startMode:b.dataset.mode});
            if (b.hasAttribute('data-import')) options.importFile();
            if (b.hasAttribute('data-templates')) options.templates();
        });
    }

    // Only answers supplied by the user become facts. Proposed tasks are editable before saving.
    function plan(d) {
        const nodes = [], edges = [];
        const add = (type,title,why,extra={}) => {
            const n = LP.makeNode(type, {title, w:340, ...extra});
            nodes.push(n);
            return {n,why};
        };
        const link = (a,b,port='bottom',to='top',label='') => edges.push(LP.makeEdge(a.n.id,port,b.n.id,to,label));
        const steps = [];
        const record = (...args) => {const entry = add(...args); steps.push(entry);return entry};
        if (d.mode==='blank') return {steps, graph:{nodes,edges}};
        const problem = d.mode==='problem', choice = d.mode==='choice', routine = d.mode==='routine';
        const start = record(problem || choice ? 'note':'objective',d.title,
            problem ? 'Le fait observé, à distinguer de la cause supposée.' : choice ? 'La question à trancher.' : 'Le cap du projet, qui ne bloque pas la première action.',
            problem || choice ? {data:{tag:problem?'Problème':'Choix'}} : {data:{vision:d.vision,kpiTarget:0},note:d.vision});
        let tail = start;
        if (d.limit) {
            const con = record('constraint',d.limit,'Une limite à respecter, sans bloquer la suite.',{data:{category:'Limite',blocking:false}});
            link(con,start,'right','left');
        }
        if (d.resource) {
            const res = record('resource',d.resource,'Un moyen que vous pouvez mobiliser.',{data:{category:'Appui'}});
            link(res,start,'left','right');
        }
        if (choice) {
            for (const [label,option,why] of [['A',d.a,d.plus],['B',d.b,d.minus]]) {
                const n = record('strategy',option,`Option ${label} à évaluer selon le même critère.`,{data:{lever:'Option '+label},note:why});
                link(start,n);
            }
        }
        if (d.approach || d.fallback || d.risk) {
            const n = record('strategy',d.approach || 'Anticiper les difficultés',
                problem ? 'Une explication à vérifier, pas une certitude.' : 'La méthode choisie et sa solution de repli.',
                {data:{lever:problem?'Cause possible':'Approche',planB:d.fallback},note:d.risk?'Risque envisagé — '+d.risk:''});
            link(tail,n);
            tail = n;
        }
        const parents = choice ? steps.filter(s=>s.n.type==='strategy') : [tail];
        let last = parents;
        d.actions.forEach((action,i)=>{
            const step = record(routine?'loop':'action',action.title,i===0 ? (routine?'Un compteur pour suivre les répétitions.':'La première action à planifier dans votre agenda.'):'Une étape qui attend la précédente.',
                {priority:i?'normal':'high',durationMin:Number(action.duration), data:routine?{targetCount:Number(d.count),cadence:{kind:d.frequency,timesPerPeriod:1,daysOfWeek:d.frequency==='weekly'?[1]:[1,2,3,4,5,6,7]}}:{}});
            last.forEach(parent=>link(parent,step));
            last=[step];
        });
        if (choice || problem || d.test) {
            const gate = record('gate',d.test,'Votre réponse active une seule des deux branches.',{data:{question:d.test,yesLabel:'Oui',noLabel:'Non'}});
            last.forEach(parent=>link(parent,gate));
            last = ['yes','no'].map((port,i)=>{
                const branch = record('action',d[port],i?'Si non · parcours alternatif':'Si oui · parcours validé',{durationMin:30});
                link(gate,branch,port,'left',i?'Non':'Oui');
                return branch;
            });
        }
        if(needs[d.need] && LP.ProCatalog){
            const card=LP.ProCatalog.buildMasterCardPartial('c5_'+d.need,null,{referenceOnly:true});
            const values={risque:d.risk,matrice_ie:d.actions[0].title,plan_b:d.fallback};
            const field=card.data.modularFields.find(f=>f.widget==='text');
            if(field && values[d.need])field.value=values[d.need];
            const tool=record('custom',card.title,needs[d.need][1],card);
            link(start,tool);
        }
        if (d.finish) {
            const end = record('outcome',d.finish,'Le résultat à vérifier après les actions.',{dueDate:d.deadline,
                data:{deliverable:d.finish,kpiLabel:d.unit || 'Résultat',kpiTarget:Number(d.target)||1,kpiUnit:d.unit||'validation'}});
            last.forEach(parent=>link(parent,end));
        } else if (d.deadline) last.forEach(p=>p.n.dueDate=d.deadline);
        const graph = {nodes,edges};
        const positions = LP.Graph.layout({graph},{gapY:144,gapX:108});
        nodes.forEach(n=>Object.assign(n,positions[n.id]));
        return {steps,graph};
    }

    function open(host, options={}) {
        const dialog=document.createElement('dialog');
        dialog.className='pg-dialog';
        dialog.setAttribute('aria-labelledby','pg-title');
        host.append(dialog);
        let mode, spec, page, d;
        const close=()=>{dialog.close();dialog.remove()};
        const cancel=()=>{close();options.onClose?.()};
        function start(key) {
            mode=key;
            spec=intents[key];
            page=spec?1:0;
            d={mode,need:'',title:'',vision:'',limit:'',resource:'',risk:'',fallback:'',deadline:'',finish:'',target:'',unit:'',
                pillar:'autre',approach:'',a:'',b:'',plus:'',minus:'',test:'',yes:'',no:'',count:'7',frequency:'daily',
                actions:[{title:'',duration:'30'}]};
            render();
        }
        const field=(key,label,placeholder='',required=false,type='text')=>`<label class="pg-field"><span>${label}${required?' *':''}</span>
            <input name="${key}" type="${type}" value="${esc(d[key])}" placeholder="${esc(placeholder)}" ${required?'required':''}
            ${type==='date'?`min="${todayISO()}"`:key==='target'?'min="0.001" step="any" max="999999999"':type==='number'?'min="1" max="999999999"':`maxlength="${key==='title'?120:180}"`}></label>`;
        function questions(){
            let html=field('title',spec.question,spec.example,true);
            if(mode==='choice'){
                html+=`<div class="pg-pair">${field('a','Option A','En ligne',true)}${field('b','Option B','En présentiel',true)}
                    ${field('plus','Atouts et limites de A','Flexible, mais travail en autonomie')}${field('minus','Atouts et limites de B','Accompagné, mais plus de trajets')}</div>`;
                html+=field('test','Quelle condition vous ferait choisir A ?','Puis-je étudier seul trois soirs par semaine ?',true);
            } else if(mode==='problem'){
                html+=field('approach','Quelle cause soupçonnez-vous ?','Trop d’interruptions le matin',true);
                html+=field('test','Comment saurez-vous si le test est concluant ?','Ai-je rendu le dossier à temps ?',true);
            } else if(mode==='strategy'){
                html+=field('approach','Quelle approche voulez-vous essayer ?','Découvrir le métier en immersion',true);
                html+=`<div class="pg-pair">${field('risk','Quel risque anticipez-vous ?','Aucune place disponible')}${field('fallback','Quel serait votre plan B ?','Faire un entretien métier')}</div>`;
            } else if(mode==='routine'){
                html+=`<div class="pg-pair"><label class="pg-field"><span>Rythme</span><select name="frequency"><option value="daily">Chaque jour</option><option value="weekly" ${d.frequency==='weekly'?'selected':''}>Chaque semaine</option></select></label>${field('count','Nombre de répétitions','7',true,'number')}</div>`;
            } else if(mode==='goal') html+=field('vision','Pourquoi est-ce important pour vous ?','Avoir plus d’énergie au quotidien');
            if(mode!=='blank'){
                html+=field('finish','Quel résultat concret visez-vous ?',spec.finish);
                if(LP.ProCatalog)html+=`<label class="pg-field"><span>Qu’est-ce qui vous freine le plus ?</span>
                    <select name="need"><option value="">Rien de particulier</option>
                    ${Object.entries(needs).map(([id,[label]])=>`<option value="${id}" ${d.need===id?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`;
                html+=`<div class="pg-pair">${field('limit','Quelle limite faut-il respecter ?','30 minutes par jour')}${field('resource','Sur quoi pouvez-vous compter ?','Un ami, un outil, une formation…')}</div>`;
            }
            return html+`<div class="pg-pair"><label class="pg-field"><span>Domaine</span><select name="pillar">
            <option value="autre">Projet personnel</option>${LP.PILLARS.map(p=>`<option value="${p.id}" ${d.pillar===p.id?'selected':''}>${esc(p.label)}</option>`).join('')}</select></label>
            ${field('deadline','Échéance','','','date')}</div>`;
        }
        function review(){
            const routine=mode==='routine';
            return `<div class="pg-field"><span>${spec.lead} *</span></div>`+d.actions.map((a,i)=>`<div class="pg-task">
                <b>${i+1}</b><input required name="task${i}" value="${esc(a.title)}" maxlength="160" placeholder="${esc(i?'Étape suivante':spec.action)}" aria-label="Étape ${i+1}">
                <input required type="number" min="1" max="1440" name="minutes${i}" value="${esc(a.duration)}" aria-label="Durée en minutes"><small>min</small>
                ${!routine && d.actions.length>1 ? `<button type="button" class="pg-mini" data-up="${i}" ${i?'':'disabled'} aria-label="Monter l’étape ${i+1}">↑</button><button type="button" class="pg-mini" data-delete="${i}" aria-label="Retirer l’étape ${i+1}">×</button>`:''}</div>`).join('')+
            (routine?'':`<button type="button" class="pg-text" data-add>＋ Ajouter une étape</button>`)+
            (d.test?`<div class="pg-check">${icon('branch')} ${esc(d.test)}</div>
                ${field('yes',mode==='choice'?'Si oui, que faire pour l’option A ?':'Si oui, comment garder ce qui fonctionne ?','Action à réaliser',true)}
                ${field('no',mode==='choice'?'Si non, que faire pour l’option B ?':'Sinon, quelle autre piste essayer ?','Action de repli',true)}`:'')+
            (d.finish?`<details ${d.target||d.unit?'open':''}><summary>Mesurer le résultat avec un chiffre</summary>
                <div class="pg-pair">${field('target','Valeur à atteindre','5',false,'number')}${field('unit','Unité','km, pages, euros…')}</div>
                <small>Sans chiffre, validez simplement le résultat quand il est atteint.</small></details>`:'')+
            `<p>Les étapes se suivent dans l’ordre affiché. Vous pourrez ensuite les déplacer, les relier ou les planifier dans l’agenda.</p>`;
        }
        function preview(){
            const aside=dialog.querySelector('.pg-preview');
            if(!aside)return;
            const {steps}=plan(d);
            aside.innerHTML=`<div class="pg-kicker">${icon('layers',15)} ${steps.length} cartes proposées</div>`+
            steps.map(({n,why},i)=>`<div class="pg-step" style="--tone:${LP.NODE_TYPES[n.type].color}"><i>${icon(LP.NODE_TYPES[n.type].icon,16)}</i>
                <div><small>${n.data.referenceOnly?'Outil de réflexion':mode==='problem'&&!i?'Problème':mode==='choice'&&!i?'Choix':esc(LP.NODE_TYPES[n.type].short)}</small>
                <strong>${esc(n.title||'À préciser')}</strong><span>${esc(why)}</span></div></div>`).join('');
        }
        function render(){
            const blank=mode==='blank';
            dialog.classList.toggle('pg-wide',page===2 || !page);
            dialog.innerHTML=`<form class="pg-form">
                <div class="pg-title"><div><div class="pg-kicker">${!page?'Nouveau projet':blank?'Création libre':`Étape ${page} sur 2 · ${page===1?'Votre situation':'Votre plan'}`}</div>
                <h2 id="pg-title">${spec?spec.name:'Par où commencer ?'}</h2></div><button type="button" data-close class="pg-btn" aria-label="Fermer">✕</button></div>
                <div class="pg-content">${page?`<div class="pg-fields"><small>* Champs obligatoires</small>${page===1?questions():review()}</div>
                ${page===2?'<aside class="pg-preview"></aside>':''}`:`<div class="pg-modes">${Object.entries(intents).map(modeButton).join('')}</div>`}</div>
                ${page?`<div class="pg-foot"><button type="button" class="pg-btn" data-back>← ${page===1?'Changer de parcours':'Retour'}</button>
                <button class="pg-btn pg-primary" type="submit">${page===1&&!blank?'Voir les cartes proposées':'Créer le tableau'} ${icon('arrow-right',16)}</button></div>`:''}</form>`;
            preview();
            dialog.querySelector('input, [data-mode]')?.focus({preventScroll:true});
        }
        function sync(t) {
            if(!t.name)return;
            t.setCustomValidity('');
            const task=/^(task|minutes)(\d+)$/.exec(t.name);
            if(task)d.actions[Number(task[2])][task[1]==='task'?'title':'duration']=t.value.trim();
            else d[t.name]=t.value.trim();
            if(t.name==='a')dialog.querySelector('[name=b]').setCustomValidity('');
            if(t.name==='unit'||t.name==='target')dialog.querySelectorAll('[name=target],[name=unit]').forEach(x=>x.setCustomValidity(''));
            if(page===2) preview();
        }
        dialog.addEventListener('input',e=>sync(e.target));
        dialog.addEventListener('change',e=>sync(e.target));
        dialog.addEventListener('cancel',e=>{e.preventDefault();cancel()});
        dialog.addEventListener('keydown',e=>e.stopPropagation());
        dialog.addEventListener('click',e=>{
            e.stopPropagation();
            const btn=e.target.closest('button');
            if(!btn||btn.type==='submit')return;
            const a=btn.dataset;
            if('close' in a)return cancel();
            if(a.mode)return start(a.mode);
            if('back' in a){page--;render();return}
            let i=0;
            if('add' in a){i=d.actions.length;d.actions.push({title:'',duration:'30'})}
            if('delete' in a){d.actions.splice(Number(a.delete),1);i=Math.max(0,Number(a.delete)-1)}
            if('up' in a){i=Number(a.up)-1;d.actions.splice(i,0,d.actions.splice(i+1,1)[0])}
            render();
            dialog.querySelector(`[name=task${i}]`)?.focus();
        });
        dialog.addEventListener('submit',e=>{
            e.preventDefault();
            const form=e.target;
            for(const input of form.querySelectorAll('input[required]'))if(!input.value.trim())input.setCustomValidity('Renseignez ce champ.');
            if(page===1&&mode==='choice'&&fold(d.a)===fold(d.b))form.elements.b.setCustomValidity('Indiquez deux options différentes.');
            if(page===2&&d.finish&&Boolean(d.target)!==Boolean(d.unit)){
                form.querySelector('details').open=true;
                form.elements[d.target?'unit':'target'].setCustomValidity('Complétez la valeur et son unité ou laissez les deux champs vides.');
            }
            if(!form.reportValidity())return;
            if(page===1 && mode!=='blank'){
                if(!d.actions[0].title)d.actions[0].title=spec.suggestion;
                if(mode==='choice'){
                    if(!d.yes||d.yes===d.lastYes)d.yes=d.lastYes='Choisir l’option A — '+d.a;
                    if(!d.no||d.no===d.lastNo)d.no=d.lastNo='Choisir l’option B — '+d.b;
                }
                if(mode==='problem'){
                    d.yes ||= 'Adopter la solution et vérifier son effet dans une semaine';
                    d.no ||= 'Relever un autre exemple et tester une seconde cause';
                }
                page++;render();return;
            }
            const pillar=LP.pillarMeta(d.pillar);
            const project=LP.Store.createProject({title:d.title,vision:d.vision,objective:d.finish||d.title,
                pillar:d.pillar,pillarLabel:d.pillar==='autre'?'Projet personnel':pillar.label,color:pillar.color,icon:pillar.icon,
                deadline:isISO(d.deadline)?d.deadline:'',allowEmpty:mode==='blank',graph:plan(d).graph,
                settings:{plannerMode:mode}});
            close();
            options.onComplete?.(project);
        });
        start(Object.hasOwn(intents,options.startMode)?options.startMode:'');
        dialog.showModal();
        return {close};
    }
    LP.Wizard={open,renderHub:home,plan};
})();

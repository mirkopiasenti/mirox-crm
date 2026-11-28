(function(){
  'use strict';
  const C=window.MiroxMonitorCore,S=window.MiroxSafe,$=id=>document.getElementById(id),e=S.escapeHtml;
  const nonce=document.querySelector('meta[name="mirox-monitor-session"]')?.content;
  const pageVersion=document.querySelector('meta[name="mirox-monitor-release"]')?.content;
  const local=location.hostname==='127.0.0.1' && location.port==='8765' && !!nonce;
  let snapshot=null,tick=0,stopped=false,lastMode='',lastRendered=null,pageHealthy=false,pageBroken=false;
  const startedAt=Date.now();
  const number=n=>Number(n).toLocaleString('it-IT',{maximumFractionDigits:2});
  const time=iso=>C.rome(new Date(iso),{hour:'2-digit',minute:'2-digit'});
  async function request(path,body){const response=await MiroxApi.fetch(path,{method:body?'POST':'GET',cache:'no-store',headers:{'X-Mirox-Monitor-Session':nonce,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(18000)});const data=await response.json();if(!response.ok)throw Object.assign(new Error(data.error || 'Servizio non disponibile'),{status:response.status});return data;}
  function fit(){
    const stage=$('monitorStage');
    const size=C.fit(innerWidth,innerHeight,stage.scrollHeight);
    stage.style.transform=`scale(${size.scale})`;
    stage.style.left=size.left+'px';
    stage.style.top=size.top+'px';
  }
  function day(p){let group=null;return `<table class="pezzi"><colgroup><col class="col-label">${p.operatori.map(()=>'<col class="col-op">').join('')}</colgroup><thead><tr><th class="col-data col-label">${e(C.rome(new Date(p.data+'T12:00:00Z'),{day:'numeric',month:'long'}).toUpperCase())}</th>${p.operatori.map(op=>`<th class="col-op">${e(op)}</th>`).join('')}</tr></thead><tbody>${p.day.map(row=>{let header='';if(row.gruppo!==group){group=row.gruppo;header=`<tr class="gruppo-header"><td colspan="${p.operatori.length+1}">${e(group)}</td></tr>`;}return header+`<tr><td class="cell-label" style="background:${S.safeCssColor(row.colore,'#f1f5f9')}">${e(row.nome)}</td>${row.operatori.map(n=>`<td class="cell-num${n?'':' zero'}">${n?number(n):''}</td>`).join('')}</tr>`;}).join('')}</tbody></table>`;}
  function metric(r){const configured=r.obiettivo>0;const pace=!configured?'Obiettivo assente':r.andamento==='RAGGIUNTO'?'Raggiunto':r.eccedenza===0?'In linea':`${r.eccedenza>0?'+':''}${number(r.eccedenza)} pt sul ritmo`;const width=configured?Math.max(0,Math.min(100,r.punti/r.obiettivo*100)):0;return `<div class="month-row"><span>${e(r.nome)}</span><div class="month-value">${number(r.punti)} <small>${configured?'/ '+number(r.obiettivo)+' pt':'pt'}</small></div><div class="month-track"><div class="month-fill" style="width:${width}%"></div></div><span class="month-pace${!configured?' unset':r.eccedenza<0?' behind':''}">${e(pace)}</span></div>${r.netto===undefined?'':`<div class="month-net">Conteggio Netto: ${number(r.netto)} · ultimo CSV: ${r.ultimo_csv?e(C.rome(new Date(r.ultimo_csv),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})):'non disponibile'}</div>`}`;}
  function render(p){$('monitorStore').textContent=p.negozio.toUpperCase();$('dayTotal').textContent=`Totale pezzi: ${number(p.totale_day)}`;$('dayTable').innerHTML=day(p);$('monthTitle').textContent=C.rome(new Date(p.data+'T12:00:00Z'),{month:'long',year:'numeric'});$('monthStandard').innerHTML=p.mensile.filter(r=>r.tabella==='avanzamento_standard').map(metric).join('') || '<p>Nessuna metrica configurata.</p>';$('monthBusiness').innerHTML=p.mensile.filter(r=>r.tabella==='avanzamento_piva').map(r=>`<div><span>${e(r.nome)}</span><strong>${number(r.punti)} pt</strong></div>`).join('');$('monthExtra').innerHTML=p.mensile.filter(r=>r.tabella==='avanzamento_extra_piva').map(metric).join('');$('monitorTimestamp').textContent='Dati: '+time(p.aggiornato_il);$('monitorStation').textContent=`${p.postazione} · Solo visione · 08:30–20:00`;lastRendered=p.aggiornato_il;}
  function renderSprint(goals) {
    const completed = goals.filter(goal => goal.residuo === 0).length;
    $('sprintScore').textContent = `${completed}/${goals.length}`;
    $('sprintGoals').innerHTML = goals.map(goal => {
      const done = goal.residuo === 0;
      return `<div class="sprint-goal${done ? ' is-complete' : ''}">
        <dt>${e(goal.nome)}</dt>
        <dd>
          <div class="sprint-remaining">${done ? '<strong>OK</strong>'
            : `<strong>−${number(goal.residuo)}</strong><span>${goal.residuo === 1 ? 'punto' : 'punti'}</span>`}</div>
          <progress aria-label="Avanzamento ${e(goal.nome)}" max="${goal.obiettivo}" value="${goal.avanzamento}"></progress>
        </dd>
      </div>`;
    }).join('');
  }
  function renderAgenda(now){
    const agenda=snapshot.agenda;
    const {next,rows,page,pages}=C.agendaPage(agenda.appuntamenti,tick);
    $('agendaSummary').innerHTML=`<span><strong>${number(agenda.totale)}</strong> Previsti</span>
      <span><strong>${number(agenda.in_attesa)}</strong> In attesa</span>
      <span><strong>${number(agenda.presentati)}</strong> Presentati</span>
      <span><strong>${number(agenda.non_presentati)}</strong> Non presentati</span>`;
    $('agendaPage').textContent=pages>1?`${page} / ${pages}`:'';
    $('agendaNext').innerHTML=next?`<div class="agenda-next">
      <p class="monitor-eyebrow">PROSSIMO APPUNTAMENTO</p>
      <div class="agenda-next-slot"><time>${time(next.ora)}</time><div><strong>${e(next.codice)}</strong>
      ${next.durata>0?`<small>${number(next.durata)} min</small>`:''}</div></div>
      <p class="countdown">${e(C.countdown(next.ora,now))}</p></div>`:
      `<p class="agenda-empty">${agenda.totale?'Nessun appuntamento in attesa.':'Nessun appuntamento previsto oggi.'}</p>`;
    $('agendaList').innerHTML=rows.map(slot=>`<li class="agenda-row"><time>${time(slot.ora)}</time>
      <div><strong>${e(slot.codice)}</strong>${slot.durata>0?`<small>${number(slot.durata)} min</small>`:''}</div></li>`).join('');
  }
  function clock(){const now=new Date();tick=Math.floor((now.getTime()-startedAt)/1000);$('monitorClock').textContent=C.rome(now,{hour:'2-digit',minute:'2-digit'});$('monitorDate').textContent=C.rome(now,{weekday:'long',day:'numeric',month:'long',year:'numeric'});if(snapshot){const f=C.freshness(snapshot,now);$('monitorData').hidden=f.hide;$('monitorHealth').textContent=f.text;$('monitorHealth').className='monitor-health'+(f.error?' is-error':f.stale?' is-stale':'');
    const showSprint = !f.hide && !!snapshot.sprint;
    $('monitorSprint').hidden = !showSprint;
    $('monitorMonth').hidden = showSprint;
    if(!f.hide)renderAgenda(now);}fit();}
  async function poll(){
    if(!local)return;
    let processing=false;
    try{
      const state=await request('/api/snapshot');
      if(pageVersion&&state.pagina_versione&&pageVersion!==state.pagina_versione){stopped=true;location.reload();return;}
      processing=true;lastMode=state.stato;
      const pairing=['non_associato','revocato'].includes(state.stato);
      $('monitorPair').hidden=!pairing;
      if(pairing){
        snapshot=null;$('monitorData').hidden=true;
        $('monitorPairHelp').textContent=state.stato==='revocato'?'Postazione revocata. Crea un nuovo codice dall’Admin per associarla di nuovo.':'Da Admin → Monitor negozio crea un codice, poi inseriscilo qui.';
        $('monitorHealth').textContent=state.stato==='revocato'?'Accesso revocato':'Postazione da associare';
      }else if(state.snapshot){
        const incoming=state.snapshot;
        snapshot=incoming.versione===2
          ? snapshot?.revisione===incoming.revisione
            ? {...snapshot,verificato_il:incoming.verificato_il,postazione:incoming.postazione}
            : window.MiroxMonitorReport.build(incoming)
          : incoming;
        if(lastRendered!==snapshot.aggiornato_il){
          render(snapshot);
          if(snapshot.sprint)renderSprint(snapshot.sprint);
        }
      }
      else if(!snapshot){$('monitorHealth').textContent=state.errore || 'In attesa del primo aggiornamento...';}
      clock();pageHealthy=pairing||!!snapshot;pageBroken=false;
    }catch(error){
      pageHealthy=false;if(processing)pageBroken=true;
      if(error.status===403){stopped=true;location.reload();return;}
      if(!snapshot)$('monitorHealth').textContent='Collegamento locale non disponibile. Recupero automatico in corso.';
    }finally{if(!stopped)setTimeout(poll,1000);}
  }
  function safeClock(){try{clock();}catch{pageHealthy=false;pageBroken=true;}}
  $('monitorPairForm').addEventListener('submit',async event=>{event.preventDefault();$('monitorPairButton').disabled=true;try{await request('/api/associa',{code:$('monitorPairCode').value});$('monitorPairCode').value='';$('monitorPairStatus').textContent='Postazione associata. Caricamento KPI...';}catch(error){$('monitorPairStatus').textContent=error.message;}finally{$('monitorPairButton').disabled=false;}});
  if(!local){$('monitorPair').hidden=false;$('monitorPairForm').hidden=true;$('monitorPairHelp').textContent='Questa pagina richiede la postazione dedicata. Scarica il pacchetto Windows da Admin → Monitor negozio e apri il collegamento locale.';$('monitorHealth').textContent='Accesso ai KPI riservato alla postazione associata.';}else{poll();const heartbeat=()=>request('/api/heartbeat',{at:Date.now(),pagina_versione:pageVersion,rendering:pageHealthy,errore_render:pageBroken}).catch(()=>{});heartbeat();setInterval(heartbeat,5000);}
  addEventListener('resize',fit);addEventListener('pagehide',()=>{stopped=true;});addEventListener('pageshow',event=>{if(event.persisted){stopped=false;poll();}});setInterval(safeClock,1000);safeClock();
})();

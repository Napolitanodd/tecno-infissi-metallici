(() => {
  const page=document.getElementById('p-preventivo-ai');
  if(!page)return;
  const $=s=>page.querySelector(s), chat=$('.ai-chat'), actions=$('.ai-actions'), error=$('.ai-error');
  const list=$('.ai-summary-list'), back=$('.ai-back');
  const prices=window.QUOTE_PRICES, ral=window.RAL_CLASSIC;
  const common=['7016','9010','9005','1013','6005','8017','3003','7021','7022','7024'];
  const woods={rovere:'Rovere naturale',noce:'Noce',castagno:'Castagno',pino:'Pino chiaro',wenge:'Wengé'};
  const colors=[...common.map(c=>'RAL '+c),...Object.values(woods).map(w=>'Effetto legno · '+w),'Da scegliere'];
  const money=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
  const num=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
  const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  let state={}, history=[], editing=null, draft=new Set();
  const has=k=>Object.prototype.hasOwnProperty.call(state,k);
  const options=(...v)=>v;
  const glassFeatures=['Trasparente','Satinato','Basso emissivo','Stratificato','Temperato','Controllo solare','Isolamento acustico'];
  const accessories=['Maniglie','Cerniere','Serrature','Cremonesi','Guarnizioni','Zanzariere','Persiane','Avvolgibili','Cassonetti','Coprifili','Soglie','Traversini'];
  const extras=['Sopraluce','Laterali fissi','Divisioni del vetro','Elementi decorativi'];
  function steps(){
    const priority=state.priority;
    const materialHint=priority==='Isolamento'?'Valuta PVC o alluminio a taglio termico con il tecnico.':priority==='Manutenzione'?'PVC e alluminio sono opzioni da valutare per una manutenzione contenuta.':priority==='Estetica'?'Legno e legno-alluminio permettono diverse finiture.':'Confronta i materiali considerando anche posa e prestazioni.';
    const a=[
      {k:'priority',label:'Priorità',q:'Che cosa conta di più per te?',opts:options('Isolamento','Manutenzione','Estetica','Budget','Non so')},
      {k:'tipo',label:'Tipologia',q:'Quale serramento vuoi configurare?',opts:options('Finestra','Portafinestra','Porta','Vetrata','Scorrevole')},
      {k:'larghezza',label:'Larghezza',q:'Quanto è largo il vano, in centimetri?',type:'number',min:1,max:2000},
      {k:'altezza',label:'Altezza',q:'Quanto è alto il vano, in centimetri?',type:'number',min:1,max:2000},
      {k:'elementi',label:'Numero di elementi',q:'Quanti serramenti con queste misure vuoi?',type:'number',min:1,max:100},
      {k:'ante',label:'Numero di ante o pannelli',q:'Quante ante o pannelli ha ciascun serramento?',opts:options('1','2','3','4','5','6','7','8')}
    ];
    for(let i=0;i<Number(state.ante||0);i++){
      const k='leaf'+i;
      a.push({k,label:'Anta '+(i+1),q:'Come vuoi che si apra l’anta '+(i+1)+'? La numerazione parte da destra, vista dall’interno.',opts:options('Fisso','Battente','Vasistas','Anta-ribalta','Scorrevole','A libro'),hint:state.tipo==='Vetrata'?'Per una parte che non si apre scegli Fisso.':''});
      if(['Battente','Anta-ribalta','Scorrevole','A libro'].includes(state[k]))a.push({k:k+'side',label:'Lato anta '+(i+1),q:'Scegli il lato delle cerniere o dello scorrimento per l’anta '+(i+1)+'.',opts:options('Destra','Sinistra')});
      if(['Battente','Anta-ribalta','Vasistas'].includes(state[k]))a.push({k:k+'dir',label:'Verso anta '+(i+1),q:'In quale verso si apre l’anta '+(i+1)+'?',opts:options('Interna','Esterna')});
    }
    a.push({k:'materiale',label:'Materiale',q:'Quale materiale preferisci? '+materialHint,opts:options('Alluminio','PVC','Legno','Legno-alluminio'),hint:materialHint});
    if(state.materiale==='Alluminio')a.push({k:'taglio',label:'Profilo alluminio',q:'Scegli il tipo di profilo. Il taglio termico aiuta a limitare il passaggio di calore attraverso il telaio.',opts:options('Taglio termico','Senza taglio termico')});
    a.push(
      {k:'interno',label:'Colore interno',q:'Quale finitura preferisci all’interno? Puoi anche scrivere un codice RAL.',opts:colors,type:'color'},
      {k:'esterno',label:'Colore esterno',q:'Vuoi lo stesso colore fuori o una finitura diversa?',opts:['Stesso colore interno',...colors],type:'color'},
      {k:'aspetto',label:'Aspetto',q:'Che aspetto vuoi per la finitura?',opts:options('Opaco','Lucido','Satinato','Da scegliere')},
      {k:'vetro',label:'Vetro',q:'Quale composizione preferisci per il vetro?',opts:options('Singolo','Doppio','Triplo','Da scegliere'),hint:priority==='Isolamento'?'Il vetro doppio o triplo può aiutare l’isolamento. La scelta dipende dal progetto.':''},
      {k:'features',label:'Caratteristiche vetro',q:'Seleziona le caratteristiche del vetro che ti interessano.',opts:glassFeatures,multi:true},
      {k:'accessori',label:'Accessori',q:'Quali accessori vuoi includere?',opts:accessories,multi:true},
      {k:'forma',label:'Forma',q:'Quale forma preferisci?',opts:options('Rettangolare','Quadrata','Ad arco','Sagomata','Da scegliere')},
      {k:'extras',label:'Personalizzazioni',q:'Vuoi aggiungere altre personalizzazioni?',opts:extras,multi:true}
    );
    return a;
  }
  function label(v){return Array.isArray(v)?v.join(', ')||'Nessuno':String(v||'');}
  function suggestions(step){
    if(step.k==='materiale'){
      if(state.priority==='Isolamento')return ['PVC','Alluminio'];
      if(state.priority==='Manutenzione'||state.priority==='Budget')return ['PVC'];
      if(state.priority==='Estetica')return ['Legno','Legno-alluminio'];
    }
    if(step.k==='taglio'&&state.priority==='Isolamento')return ['Taglio termico'];
    if(step.k==='vetro'&&state.priority==='Isolamento')return ['Doppio','Triplo'];
    return [];
  }
  function current(){const all=steps();return all.find(s=>s.k===editing)||all.find(s=>!has(s.k));}
  function save(k,v){
    history.push({...state});
    if(k==='materiale'&&v!==state.materiale)delete state.taglio;
    if(k.startsWith('leaf')&&!k.endsWith('side')&&!k.endsWith('dir')&&v!==state[k]){delete state[k+'side'];delete state[k+'dir'];}
    state[k]=v; editing=null; draft=new Set(); error.textContent=''; render();
  }
  function edit(k){history.push({...state});delete state[k];editing=k;draft=new Set();error.textContent='';render();}
  function addBubble(text,kind){
    const b=document.createElement('div');b.className='ai-bubble '+kind;b.textContent=text;chat.append(b);
  }
  function parse(step,input){
    const raw=input.trim(), n=norm(raw);
    if(step.type==='number'){
      const x=Number(raw.replace(',','.'));
      return Number.isInteger(x)&&x>=step.min&&x<=step.max?x:null;
    }
    const exact=step.opts?.find(o=>norm(o)===n);
    if(exact)return exact;
    if(step.k==='priority'){
      if(/isol|fredd|calore|termic/.test(n))return 'Isolamento';
      if(/puliz|manutenz|facile/.test(n))return 'Manutenzione';
      if(/bell|estetic|design|stile/.test(n))return 'Estetica';
      if(/risparm|econom|cost|prezz/.test(n))return 'Budget';
    }
    if(step.type==='color'){
      const code=raw.match(/^(?:ral\s*)?(\d{4})$/i)?.[1];
      if(code&&ral.some(c=>c.code===code))return 'RAL '+code;
    }
    const matches=step.opts?.filter(o=>n.includes(norm(o))&&norm(o).length>3)||[];
    return matches.length===1?matches[0]:null;
  }
  function render(){
    const all=steps(), step=current();
    const done=all.filter(s=>has(s.k)).length;
    $('.ai-progress').textContent='Passaggi completati '+done+' di '+all.length;
    chat.replaceChildren(); actions.replaceChildren();list.replaceChildren();
    addBubble('Ti aiuto a configurare il serramento. Puoi scegliere i pulsanti o scrivere una risposta breve. La stima è sempre dimostrativa.','assistant');
    for(const s of all){
      if(s===step)break;
      if(has(s.k)){addBubble(s.q,'assistant');addBubble(label(state[s.k]),'client');}
    }
    if(step){
      addBubble(step.q,'assistant');
      if(step.hint&& !step.q.includes(step.hint))addBubble(step.hint,'assistant');
      if(step.opts){
        const group=document.createElement('div');group.className='ai-options';
        step.opts.forEach(o=>{
          const b=document.createElement('button');b.type='button';b.textContent=o;
          if(suggestions(step).includes(o)){
            b.dataset.suggested='true';
            b.title='Opzione da valutare in base alla priorità indicata';
          }
          if(step.type==='color'&&o.startsWith('RAL ')){
            const chip=document.createElement('span');chip.className='ai-chip';chip.style.background=ral.find(c=>c.code===o.slice(4))?.hex||'#ddd';b.prepend(chip);
          }
          if(step.multi){
            b.setAttribute('aria-pressed',String(draft.has(o)));
            b.onclick=()=>{draft.has(o)?draft.delete(o):draft.add(o);b.setAttribute('aria-pressed',String(draft.has(o)));};
          }else b.onclick=()=>save(step.k,o);
          group.append(b);
        });
        actions.append(group);
        if(step.multi){
          const b=document.createElement('button');b.type='button';b.className='btn btn-wine';b.textContent='Conferma scelte';b.onclick=()=>save(step.k,[...draft]);actions.append(b);
        }
      }
      if(!step.multi){
        const form=document.createElement('form');form.className='ai-entry';
        const input=document.createElement('input');input.type=step.type==='number'?'number':'text';input.placeholder=step.type==='number'?'Valore in cm':'Scrivi la risposta';input.setAttribute('aria-label','Risposta alla guida');
        if(step.type==='number'){input.min=step.min;input.max=step.max;input.step='1';}
        const b=document.createElement('button');b.className='btn btn-wine';b.textContent='Invia';form.append(input,b);
        form.onsubmit=e=>{e.preventDefault();const result=parse(step,input.value);if(result===null){error.textContent='Scegli una delle opzioni proposte o inserisci un valore valido.';return;}save(step.k,result);};
        actions.append(form);
      }
    }else{
      addBubble('Configurazione completata. Controlla le scelte e la stima dimostrativa. Puoi modificarle dal riepilogo o scrivere all’azienda.','assistant');
    }
    back.disabled=history.length===0;
    for(const s of all.filter(s=>has(s.k))){
      const b=document.createElement('button');b.type='button';b.className='ai-summary-row';
      const name=document.createElement('strong');name.textContent=s.label;
      const val=document.createElement('span');val.textContent=label(state[s.k]);
      b.append(name,val);b.title='Modifica '+s.label;b.onclick=()=>edit(s.k);list.append(b);
    }
    const w=Number(state.larghezza), h=Number(state.altezza), qty=Number(state.elementi);
    const key=state.materiale==='Alluminio'?(state.taglio==='Taglio termico'?'termico':state.taglio==='Senza taglio termico'?'standard':''):state.materiale==='PVC'?'pvc':state.materiale==='Legno'?'legno_puro':state.materiale==='Legno-alluminio'?'legno':'';
    const rate=prices.materials[key]?.rate;
    const leaves=Array.from({length:Number(state.ante||1)},(_,i)=>({type:state['leaf'+i]||'Fisso',side:state['leaf'+i+'side']==='Destra'?'right':'left',direction:state['leaf'+i+'dir']||''}));
    let estimate=null;
    if(w>0&&h>0&&qty>0&&Number.isFinite(rate)){
      const area=w*h/10000, open=leaves.filter(l=>l.type!=='Fisso').length, tilt=leaves.filter(l=>l.type==='Anta-ribalta').length;
      estimate=(Math.max(area,prices.minAreaPerWindow)*rate+Math.max(0,open-1)*prices.extraOpeningLeaf+tilt*prices.extraTiltLeaf)*qty;
      $('.ai-price').textContent=money.format(estimate);
      $('.ai-price-detail').textContent=num.format(w*h*qty/10000)+' m² totali · '+qty+' elementi. La stima cambia con le scelte.';
    }else{$('.ai-price').textContent='Da completare';$('.ai-price-detail').textContent='Scegli misure e materiale per vedere la stima.';}
    const inside=state.interno||'', wood=Object.keys(woods).find(k=>inside==='Effetto legno · '+woods[k]);
    window.drawTreeWindow($('.quote-drawing'),{settings:leaves,width:w,height:h,material:state.materiale==='PVC'?'pvc':state.materiale?.includes('Legno')?'legno':'standard',ralCode:inside.startsWith('RAL ')?inside.slice(4):'',woodKey:wood||'',external:state.esterno==='Stesso colore interno'?inside:state.esterno||''});
    const lines=all.filter(s=>has(s.k)&&s.k!=='priority').map(s=>s.label+': '+label(state[s.k]));
    $('.ai-whatsapp').href='https://wa.me/393289425169?text='+encodeURIComponent('Buongiorno, vorrei un preventivo per questo serramento.\n'+lines.join('\n')+'\nStima dimostrativa: '+(estimate===null?'da completare':money.format(estimate))+'.');
    chat.scrollTop=chat.scrollHeight;
  }
  back.onclick=()=>{if(!history.length)return;state=history.pop();editing=null;draft=new Set();error.textContent='';render();};
  $('.ai-reset').onclick=()=>{state={};history=[];editing=null;draft=new Set();error.textContent='';render();};
  render();
})();

(() => {
  const top=document.querySelector('header .top'),chat=document.getElementById('chat-fab'),music=document.getElementById('music-toggle');
  if(top&&chat&&music){
    const text=Array.from(chat.childNodes).find(n=>n.nodeType===3&&n.textContent.trim());
    if(text){const label=document.createElement('span');label.className='chat-label';label.textContent=text.textContent.trim();text.replaceWith(label);}
    const tools=document.createElement('div');tools.className='header-tools';top.append(tools);tools.append(chat,music);
    const header=top.closest('header'),nav=header.querySelector('nav'),menu=document.createElement('button');
    menu.type='button';menu.className='mobile-menu';menu.textContent='Menu';menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-controls',nav.id);
    tools.append(menu);header.classList.add('mobile-nav-ready');
    const open=on=>{nav.classList.toggle('is-open',on);menu.setAttribute('aria-expanded',String(on));};
    menu.onclick=()=>open(menu.getAttribute('aria-expanded')!=='true');
    nav.addEventListener('click',e=>{if(e.target.closest('a'))open(false);});
    header.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){open(false);menu.focus();}});
  }
  document.querySelector('.skip-link')?.addEventListener('click',e=>{e.preventDefault();document.getElementById('main-content').focus();});
  const page=document.getElementById('p-preventivo-ai');
  if(!page)return;
  const guide=page.querySelector('.ai-guide'),toggle=document.createElement('button');
  toggle.type='button';toggle.className='ai-consult-toggle';toggle.textContent='Chiedi un consiglio';toggle.setAttribute('aria-expanded','false');
  const box=document.createElement('div');box.className='ai-consult';box.hidden=true;
  const form=document.createElement('form');form.className='ai-entry';
  const input=document.createElement('input');input.type='text';input.maxLength=500;input.required=true;input.placeholder='Es. Quale vetro posso valutare?';input.setAttribute('aria-label','Domanda per la guida');
  const submit=document.createElement('button');submit.type='submit';submit.className='btn btn-wine';submit.textContent='Chiedi';
  const note=document.createElement('small');note.textContent=window.GUIDE_SERVICE?'La domanda e le scelte vengono inviate al servizio AI quando premi Chiedi. Evita dati personali.':'Consigli locali basati su regole. Il servizio AI esterno è disattivato.';
  const response=document.createElement('p');response.className='ai-consult-response';response.setAttribute('role','status');
  form.append(input,submit);box.append(form,note,response);guide.append(toggle,box);
  toggle.onclick=()=>{box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',String(!box.hidden));if(!box.hidden)input.focus();};
  function localAdvice(q,context){
    const s=context.choices||{},n=q.toLowerCase();
    if(/prezz|cost|budget|econom|risparm/.test(n))return 'Per confrontare i costi, prova materiali e misure nel riepilogo. La stima usa tariffe dimostrative ed esclude IVA, posa e accessori.';
    if(/vetro|isol|fredd|caldo|termic/.test(n))return 'Puoi valutare vetro doppio o triplo e profili a taglio termico. Il risultato dipende anche dalla posa e dalle prestazioni certificate del prodotto.';
    if(/rumor|acust|silenz/.test(n))return 'Valuta un vetro con isolamento acustico e verifica con un tecnico le prestazioni dell’intero serramento e della posa.';
    if(/colore|ral|finitur|legno/.test(n))return 'Puoi scegliere colori interni ed esterni separati, oppure la stessa finitura sui due lati. Le tinte a schermo sono indicative.';
    if(/apert|anta|ribalta|scorr/.test(n))return 'Per ogni anta puoi scegliere fisso, battente, vasistas, anta-ribalta, scorrevole o a libro. Verifica gli ingombri disponibili con un tecnico.';
    return 'Per la scelta attuale ('+(s.tipo||'tipologia da scegliere')+') parti da isolamento, manutenzione, estetica e budget. Puoi chiedermi informazioni su vetri, materiali, aperture, colori o stima.';
  }
  form.onsubmit=async e=>{
    e.preventDefault();const q=input.value.trim();if(!q)return;
    const context=window.getGuideContext?.()||{};
    if(!window.GUIDE_SERVICE){response.textContent=localAdvice(q,context);return;}
    submit.disabled=true;response.textContent='Sto preparando il consiglio…';
    try{
      const r=await fetch('./api/guide',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,choices:context.choices||{}}),signal:AbortSignal.timeout(20000)});
      if(!r.ok)throw Error('Servizio non disponibile');
      const data=await r.json();response.textContent=data.answer||localAdvice(q,context);
    }catch{response.textContent='Servizio AI non disponibile. '+localAdvice(q,context);}
    finally{submit.disabled=false;}
  };
})();

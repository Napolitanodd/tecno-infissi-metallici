(() => {
  const form=document.getElementById('tree-form');
  if (!form) return;
  const field=name=>form.elements.namedItem(name);
  const value=name=>field(name)?.value || '';
  const summary=document.querySelector('.tree-result'), contact=document.querySelector('.tree-contact');
  const priceValue=document.querySelector('.tree-price-value'), priceDetail=document.querySelector('.tree-price-detail');
  const euro=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:2});
  const decimal=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
  const svg=document.querySelector('#p-preventivo-schema .quote-drawing');
  const choices={
    'Caratteristiche vetro':['Trasparente','Satinato','Basso emissivo','Stratificato','Temperato','Controllo solare','Isolamento acustico'],
    'Accessori':['Maniglie','Cerniere','Serrature','Cremonesi','Guarnizioni','Zanzariere','Persiane','Avvolgibili','Cassonetti','Coprifili','Soglie','Traversini'],
    'Personalizzazioni':['Sopraluce','Laterali fissi','Divisioni del vetro','Elementi decorativi']
  };
  form.querySelectorAll('[data-checks]').forEach(box=>{
    const key=box.dataset.checks;
    choices[key].forEach(v=>{
      const label=document.createElement('label'), input=document.createElement('input');
      input.type='checkbox'; input.name=key; input.value=v;
      label.append(input,document.createTextNode(v)); box.append(label);
    });
  });
  function icon(label) {
    const paths={
      'Finestra':'<rect x="5" y="6" width="30" height="27" rx="1"/><path d="M20 6v27"/>',
      'Portafinestra':'<rect x="9" y="3" width="22" height="35" rx="1"/><path d="M20 3v35"/>',
      'Porta':'<rect x="10" y="3" width="20" height="35" rx="1"/><path d="M25 22h3"/>',
      'Vetrata':'<rect x="3" y="7" width="34" height="26" rx="1"/><path d="M14 7v26M26 7v26"/>',
      'Scorrevole':'<rect x="3" y="7" width="34" height="26" rx="1"/><path d="M20 7v26M8 20h9m-4-4 4 4-4 4"/>',
      'Fisso':'<rect x="8" y="5" width="24" height="30" rx="1"/>',
      'Battente':'<rect x="8" y="5" width="24" height="30"/><path d="M9 6l21 14L9 34" stroke-dasharray="3 2"/>',
      'Vasistas':'<rect x="8" y="5" width="24" height="30"/><path d="M9 34l11-25 11 25"/>',
      'Anta-ribalta':'<rect x="8" y="5" width="24" height="30"/><path d="M9 6l21 14L9 34M9 6l11 8 11-8" stroke-dasharray="3 2"/>',
      'A libro':'<rect x="5" y="5" width="30" height="30"/><path d="M20 5v30M6 6l13 14L6 34M21 6l13 14-13 14" stroke-dasharray="3 2"/>'
    };
    return paths[label] ? '<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">'+paths[label]+'</svg>' : '';
  }
  function enhance(select) {
    const label=select.closest('label');
    if (!label || label.dataset.enhanced) return;
    label.dataset.enhanced='true';
    const group=document.createElement('div'); group.className='tree-visual-options';
    group.setAttribute('role','group'); group.setAttribute('aria-label',label.firstChild.textContent.trim());
    const buttons=[];
    Array.from(select.options).filter(o=>o.value).forEach(o=>{
      const b=document.createElement('button'); b.type='button'; b.className='tree-choice';
      b.innerHTML=icon(o.textContent);
      b.append(document.createTextNode(o.textContent));
      b.addEventListener('click',()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}));});
      group.append(b); buttons.push([b,o.value]);
    });
    const sync=()=>buttons.forEach(([b,v])=>b.setAttribute('aria-pressed',String(select.value===v)));
    select.addEventListener('change',sync); select.addEventListener('tree-sync',sync);
    label.after(group); label.hidden=true; sync();
  }
  const common=['7016','9010','9005','1013','6005','8017','3003','7021','7022','7024'];
  const woodNames={rovere:'Rovere naturale',noce:'Noce',castagno:'Castagno',pino:'Pino chiaro',wenge:'Wengé'};
  const colorSync=[];
  form.querySelectorAll('.tree-ral').forEach(select=>{
    select.replaceChildren(new Option('Da scegliere',''));
    const colors=window.RAL_CLASSIC;
    colors.forEach(({code})=>select.add(new Option('RAL '+code,code)));
    Object.entries(woodNames).forEach(([key,name])=>select.add(new Option('Effetto legno · '+name,'wood:'+key)));
    const wrap=document.createElement('div'); wrap.className='tree-color-picker';
    const title=document.createElement('p'); title.textContent='Colori più usati'; title.className='tree-color-title';
    const popular=document.createElement('div'); popular.className='tree-color-grid';
    const more=document.createElement('details'); more.className='tree-color-more';
    const heading=document.createElement('summary'); heading.textContent='Apri tutta la cartella RAL';
    const search=document.createElement('input'); search.type='search'; search.placeholder='Cerca codice RAL'; search.setAttribute('aria-label','Cerca codice RAL');
    const full=document.createElement('div'); full.className='tree-color-grid tree-color-full';
    more.append(heading,search,full);
    const allButtons=[];
    function swatch(parent,code,hex,label) {
      const b=document.createElement('button'); b.type='button'; b.className='tree-swatch';
      const chip=document.createElement('span'); chip.style.background=hex; chip.className='tree-swatch-chip';
      b.append(chip,document.createTextNode(label)); b.setAttribute('aria-label',label);
      b.addEventListener('click',()=>{select.value=code;select.dispatchEvent(new Event('change',{bubbles:true}));});
      parent.append(b); allButtons.push([b,code]);
    }
    common.forEach(code=>swatch(popular,code,colors.find(c=>c.code===code).hex,'RAL '+code));
    colors.forEach(({code,hex})=>swatch(full,code,hex,'RAL '+code));
    const woodGrid=document.createElement('div'); woodGrid.className='tree-color-grid';
    const woodTitle=document.createElement('p'); woodTitle.className='tree-color-title'; woodTitle.textContent='Effetto legno';
    Object.entries(woodNames).forEach(([key,name])=>swatch(woodGrid,'wood:'+key,window.QuoteWood.get(key).base,name));
    search.addEventListener('input',()=>{const q=search.value.toLowerCase().replace(/^ral\s*/,'').trim(); allButtons.filter(([b,c])=>b.parentElement===full).forEach(([b,c])=>b.hidden=!c.includes(q));});
    const sync=()=>allButtons.forEach(([b,c])=>b.setAttribute('aria-pressed',String(c===select.value)));
    select.addEventListener('change',sync); colorSync.push(sync);
    wrap.append(title,popular,more,woodTitle,woodGrid); select.closest('label').after(wrap); select.closest('label').hidden=true; sync();
  });
  form.querySelectorAll('select:not(.tree-ral)').forEach(enhance);
  const leavesBox=form.querySelector('.tree-leaves');
  function syncLeaves() {
    const count=Math.max(1,Math.min(8,Number(field('ante').value)||1));
    const current=Array.from(leavesBox.children);
    while (leavesBox.children.length>count) leavesBox.lastElementChild.remove();
    for(let i=current.length;i<count;i++) {
      const card=document.createElement('fieldset'); card.className='tree-leaf';
      card.innerHTML='<legend>Anta '+(i+1)+'</legend><label>Tipo di apertura<select class="leaf-type"><option value="">Scegli apertura</option><option>Fisso</option><option>Battente</option><option>Vasistas</option><option>Anta-ribalta</option><option>Scorrevole</option><option>A libro</option></select></label>'+
        '<div class="leaf-side"><label>Lato cerniere o scorrimento<select class="leaf-side-value"><option value="">Scegli lato</option><option>Destra</option><option>Sinistra</option></select></label></div>'+
        '<div class="leaf-direction"><label>Verso di apertura<select class="leaf-direction-value"><option value="">Scegli verso</option><option>Interna</option><option>Esterna</option></select></label></div>';
      leavesBox.append(card); card.querySelectorAll('select').forEach(enhance);
    }
    Array.from(leavesBox.children).forEach(card=>{
      const type=card.querySelector('.leaf-type').value;
      const side=['Battente','Anta-ribalta','Scorrevole','A libro'].includes(type);
      const dir=['Battente','Anta-ribalta','Vasistas'].includes(type);
      card.querySelector('.leaf-side').hidden=!side;
      card.querySelector('.leaf-direction').hidden=!dir;
      card.querySelector('.leaf-side-value').disabled=!side;
      card.querySelector('.leaf-direction-value').disabled=!dir;
    });
  }
  function update() {
    syncLeaves();
    const leaves=Array.from(leavesBox.children).map(card=>({
      type:card.querySelector('.leaf-type').value,
      side:card.querySelector('.leaf-side-value').disabled?'':card.querySelector('.leaf-side-value').value,
      direction:card.querySelector('.leaf-direction-value').disabled?'':card.querySelector('.leaf-direction-value').value
    }));
    const checked=name=>Array.from(form.querySelectorAll('input[type="checkbox"]:checked')).filter(el=>el.name===name).map(el=>el.value).join(', ');
    const color=v=>v.startsWith('wood:')?'Effetto legno · '+woodNames[v.slice(5)]:v?'RAL '+v:'';
    const material=value('materiale');
    const rows=[
      ['Tipologia',value('tipo')],
      ['Dimensioni',value('larghezza')&&value('altezza')?value('larghezza')+' × '+value('altezza')+' cm · '+value('elementi')+' elementi · '+value('ante')+' pannelli':''],
      ['Aperture',leaves.some(l=>l.type)?leaves.map((l,i)=>'Anta '+(i+1)+' · '+[l.type,l.side,l.direction].filter(Boolean).join(' · ')).join('; '):''],
      ['Materiale',[material,...(material==='Alluminio'?[value('taglio'),value('serie')?'Serie '+value('serie'):'',value('profondita')?value('profondita')+' mm':'']:[])].filter(Boolean).join(' · ')],
      ['Colore interno',color(value('interno'))],['Colore esterno',color(value('esterno'))],['Aspetto',value('aspetto')],
      ['Vetro',[value('vetro'),checked('Caratteristiche vetro')].filter(Boolean).join(' · ')],
      ['Ferramenta e accessori',checked('Accessori')],['Forma e personalizzazioni',[value('forma'),checked('Personalizzazioni')].filter(Boolean).join(' · ')]
    ];
    summary.replaceChildren();
    const list=document.createElement('dl');
    rows.filter(([,v])=>v).forEach(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;list.append(dt,dd);});
    if(list.children.length) summary.append(list);
    else {const p=document.createElement('p');p.textContent='Nessuna scelta ancora.';summary.append(p);}
    const inside=value('interno')||value('esterno');
    window.drawTreeWindow(svg,{settings:leaves.map(l=>({type:l.type||'Fisso',side:l.side==='Destra'?'right':'left',direction:l.direction})),width:Number(value('larghezza')),height:Number(value('altezza')),material:material==='PVC'?'pvc':material.includes('Legno')?'legno':'standard',ralCode:inside.startsWith('wood:')?'':inside,woodKey:inside.startsWith('wood:')?inside.slice(5):'',external:color(value('esterno'))});
    const config=window.QUOTE_PRICES;
    const key=material==='Alluminio'?(value('taglio')==='Taglio termico'?'termico':value('taglio')==='Senza taglio termico'?'standard':''):material==='PVC'?'pvc':material==='Legno'?'legno_puro':material==='Legno-alluminio'?'legno':'';
    const rate=config.materials[key]?.rate;
    const valid=Array.from(form.querySelectorAll('input[type="number"]')).every(el=>el.disabled||el.checkValidity());
    const w=Number(value('larghezza')), h=Number(value('altezza')), qty=Number(value('elementi'));
    let estimate=null;
    if(valid&&w>0&&h>0&&qty>0&&Number.isFinite(rate)){
      const area=w*h/10000, open=leaves.filter(l=>l.type&&l.type!=='Fisso').length;
      const tilt=leaves.filter(l=>l.type==='Anta-ribalta').length;
      const base=Math.max(area,config.minAreaPerWindow)*rate;
      estimate=(base+Math.max(0,open-1)*config.extraOpeningLeaf+tilt*config.extraTiltLeaf)*qty;
      priceValue.textContent=euro.format(estimate);
      priceDetail.textContent=decimal.format(area*qty)+' m² totali · '+qty+' elementi. La stima si aggiorna con le aperture selezionate.';
    }else{
      priceValue.textContent='Stima da completare';
      priceDetail.textContent=material==='Alluminio'&&!key?'Seleziona il tipo di profilo in alluminio.':'Inserisci misure valide e materiale.';
    }
    const message='Buongiorno, vorrei un preventivo per questo serramento.\n'+rows.filter(([,v])=>v).map(([k,v])=>k+': '+v).join('\n')+
      (estimate===null?'':'\nStima dimostrativa: '+euro.format(estimate)+' (IVA e posa escluse).');
    contact.href='https://wa.me/393289425169?text='+encodeURIComponent(message);
  }
  const showAlloy=()=>{
    const branch=form.querySelector('.tree-alluminio'), visible=value('materiale')==='Alluminio';
    branch.hidden=!visible; branch.querySelectorAll('input,select').forEach(el=>el.disabled=!visible);
  };
  function refresh(){showAlloy();update();}
  form.addEventListener('input',refresh); form.addEventListener('change',refresh);
  form.addEventListener('submit',e=>e.preventDefault());
  form.querySelector('.tree-reset').addEventListener('click',()=>{
    form.reset(); leavesBox.replaceChildren();
    form.querySelectorAll('select').forEach(s=>s.dispatchEvent(new Event('tree-sync')));
    colorSync.forEach(fn=>fn());
    form.querySelectorAll('details.tree-step').forEach((el,i)=>el.open=i===0); refresh();
  });
  refresh();
})();

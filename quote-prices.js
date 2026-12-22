/* Sostituire con il listino aziendale prima della pubblicazione.
   Prezzi dimostrativi in euro per m², IVA e posa escluse. */
window.QUOTE_PRICES = {
  demo: true,
  minAreaPerWindow: 1,
  extraOpeningLeaf: 45,
  extraTiltLeaf: 60,
  materials: {
    standard: { label: 'Alluminio standard', rate: 320 },
    termico: { label: 'Alluminio a taglio termico', rate: 450 },
    legno: { label: 'Alluminio-legno', rate: 650 },
    pvc: { label: 'PVC', rate: 380 },
    legno_puro: { label: 'Legno', rate: 550 }
  }
};
window.calculateQuoteEstimate = ({width,height,quantity,material,profile,leaves=[]}) => {
  const c=window.QUOTE_PRICES;
  const key=material==='Alluminio'?(profile==='Taglio termico'?'termico':profile==='Senza taglio termico'?'standard':''):
    material==='PVC'?'pvc':material==='Legno'?'legno_puro':material==='Legno-alluminio'?'legno':'';
  const rate=c.materials[key]?.rate;
  if(![width,height,quantity].every(n=>Number.isFinite(n)&&n>0)||!Number.isInteger(quantity)||!Number.isFinite(rate))return null;
  const area=width*height/10000,open=leaves.filter(l=>l.type&&l.type!=='Fisso').length;
  const tilt=leaves.filter(l=>l.type==='Anta-ribalta').length;
  const base=Math.max(area,c.minAreaPerWindow)*rate*quantity;
  const openings=Math.max(0,open-1)*c.extraOpeningLeaf*quantity,tilts=tilt*c.extraTiltLeaf*quantity;
  return {area:area*quantity,base,openings,tilts,total:base+openings+tilts,rate,minimum:c.minAreaPerWindow};
};
window.renderQuoteBreakdown = (anchor,result) => {
  let box=anchor.parentElement.querySelector('.price-breakdown');
  if(!box){
    box=document.createElement('details');box.className='price-breakdown';
    const title=document.createElement('summary');title.textContent='Come viene calcolata la stima';
    box.append(title,document.createElement('dl'));anchor.after(box);
  }
  box.hidden=!result;
  const dl=box.querySelector('dl');dl.replaceChildren();
  if(!result)return;
  const euro=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}),num=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
  for(const [label,value] of [
    ['Superficie totale',num.format(result.area)+' m²'],
    ['Tariffa di esempio',euro.format(result.rate)+'/m²'],
    ['Base (minimo '+num.format(result.minimum)+' m² per elemento)',euro.format(result.base)],
    ['Ante apribili aggiuntive',euro.format(result.openings)],
    ['Ribalta',euro.format(result.tilts)]
  ]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}
};

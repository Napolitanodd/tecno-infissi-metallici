(() => {
  const original=window.drawTreeWindow;
  const viewers=new WeakMap();
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const rad=n=>n*Math.PI/180;
  function color(hex,k=1){
    const h=/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#596268';
    const c=[1,3,5].map(i=>clamp(Math.round(parseInt(h.slice(i,i+2),16)*k),0,255));
    return 'rgb('+c.join(',')+')';
  }
  function frameColor(c){
    return window.QuoteWood.get(c.woodKey)?.base || window.QuoteColors.get(c.ralCode)?.hex ||
      ({pvc:'#d8ddd5',legno:'#92643d'}[c.material]||'#596268');
  }
  function exterior(c,f){
    const code=(c.external||'').match(/RAL (\d{4})/)?.[1];
    if(code)return window.QuoteColors.get(code)?.hex||f;
    const wood=Object.keys({rovere:1,noce:1,castagno:1,pino:1,wenge:1}).find(k=>(c.external||'').includes(window.QuoteWood.get(k)?.name||'!'));
    return wood?window.QuoteWood.get(wood).base:f;
  }
  function mount(svg){
    const panel=document.createElement('div');panel.className='viewer3d';
    panel.innerHTML='<div class="v3-toolbar"><strong>Vista del serramento</strong><div class="v3-tabs" role="group" aria-label="Tipo di vista"><button type="button" class="v3-2d" aria-pressed="true">2D</button><button type="button" class="v3-3d" aria-pressed="false">Esplora in 3D</button></div></div><div class="v3-stage" hidden><canvas tabindex="0" role="img" aria-label="Modello tridimensionale interattivo. Usa le frecce per ruotare."></canvas><p class="v3-help">Trascina per ruotare. Da tastiera usa le frecce.</p><div class="v3-controls"><button type="button" class="v3-open" aria-pressed="false">Apri ante</button><button type="button" class="v3-tilt" aria-pressed="false">Ribalta</button><button type="button" class="v3-face">Gira lato</button><button type="button" class="v3-reset">Ripristina vista</button></div></div>';
    svg.before(panel);
    const stage=panel.querySelector('.v3-stage'),canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d');
    let config=null,active=false,yaw=-24,pitch=12,opened=false,tilted=false,back=false,drag=null,observer;
    const button=s=>panel.querySelector(s);
    function render(){
      if(!active||!ctx)return;
      const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
      const d=Math.min(window.devicePixelRatio||1,2),W=rect.width,H=rect.height;
      canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);
      ctx.clearRect(0,0,W,H);
      const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#f4f7ef');bg.addColorStop(1,'#d7e2db');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
      if(!config?.width||!config?.height){ctx.fillStyle='#394331';ctx.font='15px system-ui';ctx.textAlign='center';ctx.fillText('Inserisci prima le misure',W/2,H/2);return;}
      const c=config,ratio=c.width/c.height,wide=2.6*Math.min(1,ratio),high=2.6*Math.min(1,1/ratio),depth=.14;
      const inner=frameColor(c),outer=exterior(c,inner),faces=[];
      const ya=rad(yaw+(back?180:0)),pi=rad(pitch);
      function rotate(p){
        const x=p[0]*Math.cos(ya)+p[2]*Math.sin(ya),z=-p[0]*Math.sin(ya)+p[2]*Math.cos(ya);
        return [x,p[1]*Math.cos(pi)-z*Math.sin(pi),p[1]*Math.sin(pi)+z*Math.cos(pi)];
      }
      function face(points,hex,shade=1,glass=false){
        const p=points.map(rotate),z=p.reduce((s,v)=>s+v[2],0)/p.length;
        const scale=Math.min(W*.73/Math.max(wide,1),H*.72/Math.max(high,1));
        const projected=p.map(([x,y,z])=>{const f=5.5/(5.5-z);return [W/2+x*scale*f,H*.48-y*scale*f];});
        faces.push({p:projected,z,hex,shade,glass});
      }
      function box(x,y,z,w,h,d,f,b,transform=p=>p,glass=false){
        const v=[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],[x,y,z-d],[x+w,y,z-d],[x+w,y+h,z-d],[x,y+h,z-d]].map(transform);
        for(const [ids,col,shade] of [[[0,1,2,3],f,1],[[5,4,7,6],b,1],[[4,0,3,7],f,.72],[[1,5,6,2],f,.82],[[3,2,6,7],f,1.14],[[4,5,1,0],f,.68]]){
          face(ids.map(i=>v[i]),col,shade,glass);
        }
      }
      const l=-wide/2,b=-high/2,t=Math.min(.11,wide/12,high/12),z=depth/2;
      box(l,b,z,t,high,depth,inner,outer);box(l+wide-t,b,z,t,high,depth,inner,outer);
      box(l+t,b,z,wide-2*t,t,depth,inner,outer);box(l+t,b+high-t,z,wide-2*t,t,depth,inner,outer);
      const leaves=c.settings?.length?c.settings:[{type:'Fisso'}],pw=(wide-2*t)/leaves.length;
      leaves.forEach((leaf,i)=>{
        const x=l+t+(leaves.length-1-i)*pw,y=b+t,h=high-2*t,rail=Math.min(t*.58,pw/5,h/8),right=leaf.side==='right';
        const hinge=right?x+pw:x,sign=right?-1:1;
        function transform(p){
          let [px,py,pz]=p;
          if(tilted&&leaf.type==='Vasistas'||tilted&&leaf.type==='Anta-ribalta'){
            const a=rad(-20),dy=py-y,dz=pz-z;return [px,y+dy*Math.cos(a)-dz*Math.sin(a),z+dy*Math.sin(a)+dz*Math.cos(a)];
          }
          if(opened&&leaf.type!=='Fisso'){
            if(leaf.type==='Scorrevole'){px+=(right?1:-1)*pw*.45;return [px,py,pz+.025];}
            const a=rad((leaf.direction==='Esterna'?-1:1)*(right?-58:58)),dx=px-hinge,dz=pz-z;
            return [hinge+dx*Math.cos(a)+dz*Math.sin(a),py,z-dx*Math.sin(a)+dz*Math.cos(a)];
          }
          return [px,py,pz];
        }
        box(x,y,z+.012,rail,h,depth*.7,inner,outer,transform);
        box(x+pw-rail,y,z+.012,rail,h,depth*.7,inner,outer,transform);
        box(x+rail,y,z+.012,pw-2*rail,rail,depth*.7,inner,outer,transform);
        box(x+rail,y+h-rail,z+.012,pw-2*rail,rail,depth*.7,inner,outer,transform);
        box(x+rail,y+rail,z-.012,pw-2*rail,h-2*rail,.025,'#a8c8d2','#9bb9c6',transform,true);
        if(leaf.type!=='Fisso'&&pw>rail*3){
          const hx=right?x+rail*.55:x+pw-rail*.55;
          box(hx-rail*.18,y+h*.45,z+.052,rail*.36,h*.105,.035,'#c7cdd0','#7e898c',transform);
        }
      });
      faces.sort((a,b)=>a.z-b.z);
      for(const f of faces){
        ctx.beginPath();f.p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
        ctx.fillStyle=color(f.hex,f.shade);ctx.globalAlpha=f.glass?.82:1;ctx.fill();ctx.globalAlpha=1;
        ctx.strokeStyle=f.glass?'rgba(75,111,125,.65)':'rgba(34,43,38,.36)';ctx.lineWidth=.8;ctx.stroke();
        if(f.glass&&f.p.length===4){
          ctx.save();ctx.clip();ctx.beginPath();ctx.moveTo(...f.p[0]);ctx.lineTo(...f.p[2]);ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=5;ctx.stroke();ctx.restore();
        }
      }
      canvas.setAttribute('aria-label','Vista 3D del serramento '+c.width+' per '+c.height+' cm, '+leaves.length+' pannelli. Usa le frecce per ruotare.');
    }
    function mode(on){
      active=on;svg.style.display=on?'none':'';stage.hidden=!on;
      button('.v3-2d').setAttribute('aria-pressed',String(!on));button('.v3-3d').setAttribute('aria-pressed',String(on));
      if(on)render();
    }
    const sync=()=>{button('.v3-open').setAttribute('aria-pressed',String(opened));button('.v3-tilt').setAttribute('aria-pressed',String(tilted));render();};
    button('.v3-2d').onclick=()=>mode(false);button('.v3-3d').onclick=()=>mode(true);
    button('.v3-open').onclick=()=>{opened=!opened;tilted=false;sync();};
    button('.v3-tilt').onclick=()=>{tilted=!tilted;opened=false;sync();};
    button('.v3-face').onclick=()=>{back=!back;render();};
    button('.v3-reset').onclick=()=>{yaw=-24;pitch=12;opened=false;tilted=false;back=false;sync();};
    canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.65;pitch=clamp(pitch+(e.clientY-drag[1])*.5,-45,45);drag=[e.clientX,e.clientY];render();});
    const release=()=>{drag=null;};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
    canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();yaw+=e.key==='ArrowLeft'?-10:e.key==='ArrowRight'?10:0;pitch=clamp(pitch+(e.key==='ArrowUp'?-8:e.key==='ArrowDown'?8:0),-45,45);render();});
    if('ResizeObserver'in window){observer=new ResizeObserver(render);observer.observe(stage);}else window.addEventListener('resize',render);
    return {update(c){config=c;button('.v3-tilt').disabled=!c.settings?.some(l=>['Vasistas','Anta-ribalta'].includes(l.type));button('.v3-open').disabled=!c.settings?.some(l=>l.type&&l.type!=='Fisso');if(button('.v3-tilt').disabled)tilted=false;if(button('.v3-open').disabled)opened=false;sync();}};
  }
  window.drawTreeWindow=(svg,c)=>{original(svg,c);let v=viewers.get(svg);if(!v){v=mount(svg);viewers.set(svg,v);}v.update(c);};
})();

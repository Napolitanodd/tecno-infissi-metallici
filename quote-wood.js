// Illustrative wood-effect finishes, without manufacturer-specific codes.
(() => {
  const finishes = {
    rovere: {name:'Rovere naturale',base:'#a77a48',light:'#d7ad72',dark:'#68451f'},
    noce: {name:'Noce',base:'#765039',light:'#ac7951',dark:'#40291d'},
    castagno: {name:'Castagno',base:'#87552f',light:'#be8950',dark:'#523018'},
    pino: {name:'Pino chiaro',base:'#c79b61',light:'#ecd09c',dark:'#92632f'},
    wenge: {name:'Wengé',base:'#49352b',light:'#755442',dark:'#251a16'}
  };
  function grain(f) {
    let lines = '';
    for (let i=0;i<34;i++) {
      const y = i*2.5;
      const a = 1.5 + (i*7%5)*.8;
      const b = (i*3%7)-3;
      lines += '<path d="M-4 '+y+' C 22 '+(y+a)+' 38 '+(y-a)+' 64 '+(y+b)+' S 103 '+(y+a)+' 132 '+y+'" fill="none" stroke="'+(i%4===0?f.light:f.dark)+'" stroke-width="'+(i%5===0?1.1:.55)+'" opacity="'+(i%4===0?.55:.42)+'"/>';
    }
    return lines;
  }
  function image(key) {
    const f=finishes[key];
    if (!f) return '';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="85"><rect width="128" height="85" fill="'+f.base+'"/>'+grain(f)+'</svg>';
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  }
  function pattern(id,key,vertical) {
    const f=finishes[key];
    if (!f) return '';
    return '<pattern id="'+id+'" width="128" height="85" patternUnits="userSpaceOnUse"'+(vertical?' patternTransform="rotate(90)"':'')+'><rect width="128" height="85" fill="'+f.base+'"/>'+grain(f)+'</pattern>';
  }
  function setup(group,select) {
    const grid=group.querySelector('.quote-wood-grid');
    const field=group.querySelector('[name="wood"]');
    const buttons=[];
    function refresh() {
      buttons.forEach(([key,button])=>button.setAttribute('aria-pressed',String(field.value===key)));
    }
    Object.entries(finishes).forEach(([key,f])=>{
      const button=document.createElement('button');
      button.type='button'; button.className='quote-wood-option';
      const swatch=document.createElement('span');
      swatch.className='quote-wood-swatch';
      swatch.style.backgroundColor=f.base;
      swatch.style.backgroundImage=image(key);
      swatch.setAttribute('aria-hidden','true');
      const name=document.createElement('span'); name.textContent=f.name;
      button.append(swatch,name);
      button.addEventListener('click',()=>select(key));
      buttons.push([key,button]); grid.append(button);
    });
    group.addEventListener('quote-color-change',refresh);
    refresh();
  }
  window.QuoteWood={get:key=>finishes[key],image,pattern,setup};
})();

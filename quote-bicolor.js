(() => {
  const woodKeys = ['rovere','noce','castagno','pino','wenge'];
  function finish(value) {
    if (!value) return null;
    const [type,key] = value.split(':');
    if (type === 'ral' && window.QuoteColors.get(key)) return {label:window.QuoteColors.label(key),hex:window.QuoteColors.get(key).hex};
    const wood = type === 'wood' && window.QuoteWood.get(key);
    return wood ? {label:'Effetto legno '+wood.name,hex:wood.base,wood:key} : null;
  }
  function inside(group) {
    const wood = group.querySelector('[name="wood"]').value;
    const ral = group.querySelector('[name="ral"]').value;
    return wood ? 'wood:'+wood : ral ? 'ral:'+ral : '';
  }
  function setup(group) {
    const toggle=group.querySelector('[name="bicolor"]');
    const fields=group.querySelector('.quote-bicolor-fields');
    const caption=group.querySelector('.quote-inner-caption');
    const standardHeading=group.querySelector('.quote-standard-heading');
    const standardGrid=group.querySelector('.quote-exterior-standard');
    const exterior=group.querySelector('[name="exterior"]');
    const chip=group.querySelector('.quote-exterior-chip');
    const name=group.querySelector('.quote-exterior-name');
    const standardButtons=[];
    window.QuoteColors.standardCodes.forEach(code=>{
      const button=document.createElement('button');
      button.type='button'; button.className='quote-popular-option';
      const swatch=document.createElement('span');
      swatch.className='quote-harmony-swatch';
      swatch.style.backgroundColor=window.QuoteColors.get(code).hex;
      swatch.setAttribute('aria-hidden','true');
      const text=document.createElement('span');
      text.textContent=window.QuoteColors.label(code);
      button.append(swatch,text);
      button.addEventListener('click',()=>{
        exterior.value='ral:'+code;
        exterior.dispatchEvent(new Event('change',{bubbles:true}));
      });
      standardButtons.push([code,button]); standardGrid.append(button);
    });
    const colors=document.createElement('optgroup');
    colors.label='Colori RAL Classic';
    window.RAL_CLASSIC.forEach(({code})=>{
      const option=document.createElement('option');
      option.value='ral:'+code; option.textContent=window.QuoteColors.label(code); colors.append(option);
    });
    const woods=document.createElement('optgroup');
    woods.label='Finitura effetto legno';
    woodKeys.forEach(key=>{
      const option=document.createElement('option');
      option.value='wood:'+key; option.textContent=window.QuoteWood.get(key).name; woods.append(option);
    });
    exterior.append(colors,woods);
    function refresh() {
      fields.hidden=!toggle.checked;
      caption.hidden=!toggle.checked;
      standardHeading.textContent=toggle.checked ? 'Finiture standard interne' : 'Finiture standard';
      exterior.disabled=!toggle.checked;
      standardButtons.forEach(([code,button])=>button.setAttribute('aria-pressed',String(exterior.value==='ral:'+code)));
      const selected=finish(exterior.value);
      name.textContent=selected ? 'Esterno · '+selected.label : 'Finitura esterna da scegliere';
      chip.style.backgroundColor=selected?.hex || '#aeb6ba';
      chip.style.backgroundImage=selected?.wood ? window.QuoteWood.image(selected.wood) : '';
    }
    toggle.addEventListener('change',refresh);
    exterior.addEventListener('change',refresh);
    refresh();
  }
  function describe(group) {
    const enabled=group.querySelector('[name="bicolor"]').checked;
    const inner=finish(inside(group));
    if (!enabled) return {complete:true,text:inner?.label || 'Finitura da scegliere'};
    const outer=finish(group.querySelector('[name="exterior"]').value);
    return {complete:!!inner && !!outer,text:'Bicolore, interno '+(inner?.label || 'da scegliere')+', esterno '+(outer?.label || 'da scegliere')};
  }
  window.QuoteBicolor={setup,describe};
})();

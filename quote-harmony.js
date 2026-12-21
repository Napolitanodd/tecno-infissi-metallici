// Suggestions based on approximate sRGB colors and CIELAB distances.
(() => {
  const popular = window.QuoteColors.standardCodes;
  const wallColors = [
    ['#f3efe3','Bianco / intonaco chiaro'], ['#d6c6ad','Beige / sabbia'],
    ['#b2aaa0','Pietra grigia'], ['#dfc99e','Pietra dorata'],
    ['#ad7761','Mattone / terracotta'], ['#c5b6a8','Tortora'],
    ['#767873','Grigio scuro'], ['#b6a18a','Legno / marrone']
  ];
  function lab(hex) {
    const rgb = [1,3,5].map(i => {
      const c = parseInt(hex.slice(i,i+2),16) / 255;
      return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    });
    const [r,g,b] = rgb;
    const xyz = [(r*.4124564+g*.3575761+b*.1804375)/.95047,
      r*.2126729+g*.7151522+b*.0721750,
      (r*.0193339+g*.1191920+b*.9503041)/1.08883];
    const [x,y,z] = xyz.map(v => v > 216/24389 ? Math.cbrt(v) : (24389/27*v+16)/116);
    return [116*y-16, 500*(x-y), 200*(y-z)];
  }
  const distance = (a,b) => Math.hypot(...a.map((v,i) => v-b[i]));
  const chroma = v => Math.hypot(v[1],v[2]);
  function setup(group, apply) {
    const popularGrid = group.querySelector('.quote-popular-grid');
    const wall = group.querySelector('.quote-wall'), trim = group.querySelector('.quote-trim');
    const wallCustom = group.querySelector('.quote-wall-custom'), trimCustom = group.querySelector('.quote-trim-custom');
    const mode = group.querySelector('.quote-harmony-mode'), result = group.querySelector('.quote-harmony-result');
    const field = group.querySelector('[name="ral"]');
    const popularButtons = [];
    function makeChip(code, className) {
      const color = window.QuoteColors.get(code);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = className;
      const swatch = document.createElement('span');
      swatch.className = 'quote-harmony-swatch';
      swatch.style.backgroundColor = color.hex;
      swatch.setAttribute('aria-hidden','true');
      const title = document.createElement('span');
      title.textContent = window.QuoteColors.label(code);
      button.append(swatch,title);
      button.addEventListener('click', () => { apply(code); refreshSelected(); });
      return button;
    }
    function refreshSelected() {
      popularButtons.forEach(([code,button]) => button.setAttribute('aria-pressed',String(field.value === code)));
    }
    popular.forEach(code => {
      const button = makeChip(code,'quote-popular-option');
      popularButtons.push([code,button]);
      popularGrid.append(button);
    });
    function fill(select, first) {
      [[ '',first ], ...wallColors, ['custom','Colore personalizzato']].forEach(([value,text]) => {
        const option = document.createElement('option');
        option.value = value; option.textContent = text; select.append(option);
      });
    }
    fill(wall,'Scegli il colore della facciata');
    fill(trim,'Nessuno / non indicato');
    function update() {
      wallCustom.hidden = wall.value !== 'custom';
      trimCustom.hidden = trim.value !== 'custom';
      const wallHex = wall.value === 'custom' ? wallCustom.value : wall.value;
      const trimHex = trim.value === 'custom' ? trimCustom.value : trim.value;
      result.replaceChildren();
      if (!wallHex) {
        const hint = document.createElement('p');
        hint.textContent = 'Scegli il colore della facciata per vedere gli abbinamenti.';
        result.append(hint);
        return;
      }
      const base = lab(wallHex);
      const reference = trimHex ? lab(trimHex) : base;
      const mixed = base.map((v,i) => v*.75 + reference[i]*.25);
      const contrast = mode.value === 'contrast';
      const target = [
        Math.max(0,Math.min(100,mixed[0] + (contrast ? (mixed[0] > 55 ? -38 : 38) : -12))),
        mixed[1]*(contrast ? .35 : .8), mixed[2]*(contrast ? .35 : .8)
      ];
      const ranked = window.RAL_CLASSIC.map(color => {
        const value = lab(color.hex);
        const score = distance(value,target) + Math.max(0,chroma(value)-35)*.5 - (popular.includes(color.code) ? 1.5 : 0);
        return {code:color.code,score};
      }).sort((a,b) => a.score-b.score).slice(0,3);
      const title = document.createElement('p');
      title.className = 'quote-harmony-heading';
      title.textContent = 'Suggerimento principale';
      result.append(title,makeChip(ranked[0].code,'quote-harmony-main'));
      const reason = document.createElement('p');
      reason.textContent = contrast
        ? 'Scelto per creare un contrasto di luminosità con i colori indicati.'
        : 'Scelto per richiamare le tonalità indicate con una leggera differenza di luminosità.';
      result.append(reason);
      const alternatives = document.createElement('div');
      alternatives.className = 'quote-harmony-alternatives';
      ranked.slice(1).forEach(({code}) => alternatives.append(makeChip(code,'quote-harmony-alt')));
      result.append(alternatives);
    }
    [wall,trim,mode].forEach(el => el.addEventListener('change',update));
    [wallCustom,trimCustom].forEach(el => el.addEventListener('input',update));
    group.addEventListener('quote-color-change',refreshSelected);
    refreshSelected();
    update();
  }
  window.QuoteHarmony = { setup };
})();

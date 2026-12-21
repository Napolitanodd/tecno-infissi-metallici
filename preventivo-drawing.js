(() => {
  let drawingId = 0;
  function drawTreeWindow(svg, config) {
    const {settings, width, height, material, ralCode, woodKey, external} = config;
    const leaves = settings.length;
    if (!(width > 0 && height > 0)) {
      svg.innerHTML = '<text x="220" y="170" text-anchor="middle" fill="#434d37" font-size="16">Inserisci misure valide</text>';
      svg.setAttribute('aria-label','Inserisci misure valide'); return;
    }
    const w=width, h=height;
    const scale = Math.min(264 / w, 210 / h);
    const dw = w * scale, dh = h * scale;
    const x = 245 - dw / 2, y = 150 - dh / 2;
    const right = x + dw, bottom = y + dh;

    const finishes = {
      standard: ['#596268','#aeb6ba','#454d52','#737d83'],
      termico: ['#46535a','#9caeb6','#333e44','#697880'],
      legno: ['#805533','#c39a6a','#5b3821','#a97548'],
      pvc: ['#d4d7d2','#ffffff','#a6aaa5','#e8ebe6']
    };
    const ral = window.QuoteColors.get(ralCode);
    const wood = window.QuoteWood.get(woodKey);
    const shade = (hex, target, amount) => {
      const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
      return '#' + rgb.map(c => Math.round(c + (target - c) * amount).toString(16).padStart(2, '0')).join('');
    };
    const f = wood ? [wood.base, wood.light, wood.dark, wood.base] : ral ? [ral.hex, shade(ral.hex, 255, .35), shade(ral.hex, 0, .35), shade(ral.hex, 255, .12)] : (finishes[material] || finishes.standard);
    const id = 'treeWin' + (++drawingId);
    const frame = Math.min(10, dw / 6, dh / 6);
    let s = '<defs>' + (wood ? window.QuoteWood.pattern(id+'grainH',woodKey,false) + window.QuoteWood.pattern(id+'grainV',woodKey,true) : '') +
      '<linearGradient id="' + id + 'frame" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + f[1] + '"/><stop offset=".23" stop-color="' + f[0] + '"/><stop offset=".55" stop-color="' + f[3] + '"/><stop offset="1" stop-color="' + f[2] + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'glass" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#b6d2dd"/><stop offset=".35" stop-color="#e2edf0"/><stop offset=".7" stop-color="#a7c3ca"/><stop offset="1" stop-color="#718e98"/></linearGradient>' +
      '<linearGradient id="' + id + 'shine" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".65"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + id + 'metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8fafb"/><stop offset=".48" stop-color="#929da3"/><stop offset="1" stop-color="#46535b"/></linearGradient>' +
      '<pattern id="' + id + 'grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#cdd8d2" stroke-width=".7"/></pattern>' +
      '</defs><rect x="1" y="1" width="438" height="338" rx="13" fill="#f3f6f2"/>' +
      '<rect x="1" y="1" width="438" height="338" rx="13" fill="url(#' + id + 'grid)" opacity=".7"/>' +
      '<rect x="' + (x+5) + '" y="' + (y+7) + '" width="' + dw + '" height="' + dh + '" rx="2" fill="#25342c" opacity=".19"/>' +
      '<path d="M' + right + ' ' + y + ' l5 5 v' + dh + ' l-5 -5Z M' + x + ' ' + bottom + ' l5 5 h' + dw + ' l-5 -5Z" fill="' + f[2] + '"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + dw + '" height="' + dh + '" rx="1" fill="url(#' + id + (wood ? 'grainH' : 'frame') + ')" stroke="' + f[2] + '" stroke-width="1.5"/>' +
      (wood ? '<rect x="'+x+'" y="'+y+'" width="'+frame+'" height="'+dh+'" fill="url(#'+id+'grainV)"/><rect x="'+(right-frame)+'" y="'+y+'" width="'+frame+'" height="'+dh+'" fill="url(#'+id+'grainV)"/>' : '') +
      '<rect x="' + (x+frame*.35) + '" y="' + (y+frame*.35) + '" width="' + (dw-frame*.7) + '" height="' + (dh-frame*.7) + '" fill="none" stroke="' + f[1] + '" stroke-opacity=".8" stroke-width="1"/>';
    const innerWidth = dw - 2*frame, innerHeight = dh - 2*frame;
    const panels = Math.max(1, leaves), panelWidth = innerWidth / panels;
    for (let i = 0; i < panels; i++) {
      const px = x + frame + i*panelWidth, py = y + frame;
      const index = leaves - 1 - i;
      const leaf = leaves ? settings[index] : null;
      const rail = Math.min(5, panelWidth / 6, innerHeight / 8);
      const gx = px + rail, gy = py + rail, gw = panelWidth - 2*rail, gh = innerHeight - 2*rail;
      s += '<rect x="' + px + '" y="' + py + '" width="' + panelWidth + '" height="' + innerHeight + '" fill="url(#' + id + (wood ? 'grainH' : 'frame') + ')" stroke="' + f[2] + '" stroke-width="1"/>' +
        (wood ? '<rect x="'+px+'" y="'+py+'" width="'+rail+'" height="'+innerHeight+'" fill="url(#'+id+'grainV)"/><rect x="'+(px+panelWidth-rail)+'" y="'+py+'" width="'+rail+'" height="'+innerHeight+'" fill="url(#'+id+'grainV)"/>' : '') +
        '<rect x="' + (gx-1) + '" y="' + (gy-1) + '" width="' + (gw+2) + '" height="' + (gh+2) + '" fill="#34474c"/>' +
        '<svg x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gh + '" viewBox="0 0 100 160" preserveAspectRatio="none" overflow="hidden">' +
        '<rect width="100" height="160" fill="url(#' + id + 'glass)"/>' +
        '<path d="M0 10 L35 0 H68 L0 105Z M100 27 V49 L28 160 H12Z" fill="url(#' + id + 'shine)"/>' +
        '<path d="M0 115 Q27 105 53 116 T100 109 V160 H0Z" fill="#72939a" opacity=".13"/>' +
        '<path d="M0 145 Q45 135 100 139" fill="none" stroke="#eef8f7" stroke-width="2" opacity=".3"/></svg>';
      if (!leaf) continue;
      const hingeRight = leaf.side === 'right';
      const hinged = ['Battente','Anta-ribalta','Vasistas','A libro'].includes(leaf.type);
      const hx = hingeRight ? px + panelWidth - rail/2 : px + rail/2;
      const handleX = hingeRight ? px + rail/2 : px + panelWidth - rail/2;
      if (leaf.type !== 'Fisso' && panelWidth > 13 && innerHeight > 30) {
        for (const fraction of hinged && leaf.type !== 'Vasistas' ? [.22,.78] : []) {
          s += '<rect x="' + (hx-2) + '" y="' + (py+innerHeight*fraction-5) + '" width="4" height="10" rx="1.8" fill="url(#' + id + 'metal)" stroke="' + f[2] + '" stroke-width=".7"/>';
        }
        s += '<rect x="' + (handleX-2.8) + '" y="' + (py+innerHeight*.47-5) + '" width="5.6" height="11" rx="2" fill="url(#' + id + 'metal)" stroke="#4a5558" stroke-width=".7"/>' +
          '<path d="M' + handleX + ' ' + (py+innerHeight*.47) + ' v10" stroke="#46535b" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M' + handleX + ' ' + (py+innerHeight*.47) + ' v9" stroke="#e6ecee" stroke-width="1.6" stroke-linecap="round"/>';
      }
      const hinge = hingeRight ? gx+gw : gx, tip = hingeRight ? gx : gx+gw;
      if (leaf.type === 'Battente' || leaf.type === 'Anta-ribalta' || leaf.type === 'A libro') s += '<path d="M' + hinge + ' ' + gy + ' L' + tip + ' ' + (gy+gh/2) + ' L' + hinge + ' ' + (gy+gh) + '" stroke="#6e1526" stroke-width="1.4" stroke-dasharray="4 4" fill="none" opacity=".85"/>';
      if (leaf.type === 'Scorrevole') {
        const sign=hingeRight?1:-1, start=hingeRight?gx+gw*.2:gx+gw*.8, end=start+sign*gw*.6, mid=gy+gh*.45;
        s += '<path d="M'+start+' '+mid+' H'+end+' l'+(-sign*5)+' -4 M'+end+' '+mid+' l'+(-sign*5)+' 4" fill="none" stroke="#6e1526" stroke-width="2"/>';
      }
      if (leaf.type === 'A libro') s += '<path d="M'+(gx+gw/2)+' '+gy+' v'+gh+'" stroke="#6e1526" stroke-width="2" stroke-dasharray="3 3"/>';
      if (leaf.direction && gw>22 && gh>40) {
        s += '<text x="'+(gx+gw/2)+'" y="'+(gy+gh*.18)+'" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#4d0e1a">'+(leaf.direction==='Interna'?'I':'E')+'</text>';
      }
      if (leaf.type === 'Vasistas') {
        s += '<path d="M'+(gx+2)+' '+(gy+gh-2)+' L'+(gx+gw/2)+' '+(gy+Math.max(3,gh*.7))+' L'+(gx+gw-2)+' '+(gy+gh-2)+'" fill="none" stroke="#245775" stroke-width="2.4"/>';
      }
      if (leaf.type === 'Anta-ribalta') {
        s += '<path d="M' + (gx+2) + ' ' + (gy+2) + ' L' + (gx+gw/2) + ' ' + (gy+Math.min(18,gh/4)) + ' L' + (gx+gw-2) + ' ' + (gy+2) + '" fill="none" stroke="#245775" stroke-width="2.4"/>';
      }
      const badge = Math.min(10, panelWidth*.29, innerHeight*.18);
      const bx = px + panelWidth/2, by = py + innerHeight*.72;
      s += '<circle cx="' + bx + '" cy="' + by + '" r="' + badge + '" fill="#fff" fill-opacity=".92" stroke="#52635b" stroke-width=".8"/>' +
        '<text x="' + bx + '" y="' + by + '" text-anchor="middle" dominant-baseline="central" font-family="system-ui,sans-serif" font-size="' + (badge*1.25) + '" font-weight="750" fill="#26372c">' + (leaves-i) + '</text>';
    }
    s += '<g fill="none" stroke="#6e1526" stroke-width="1.3">' +
      '<path d="M' + x + ' ' + (bottom+5) + ' V294 M' + right + ' ' + (bottom+5) + ' V294 M' + x + ' 283 H' + right + '"/>' +
      '<path d="M' + (x+5) + ' 279 L' + x + ' 283 L' + (x+5) + ' 287 M' + (right-5) + ' 279 L' + right + ' 283 L' + (right-5) + ' 287"/>' +
      '<path d="M' + (x-4) + ' ' + y + ' H69 M' + (x-4) + ' ' + bottom + ' H69 M79 ' + y + ' V' + bottom + '"/>' +
      '<path d="M75 ' + (y+5) + ' L79 ' + y + ' L83 ' + (y+5) + ' M75 ' + (bottom-5) + ' L79 ' + bottom + ' L83 ' + (bottom-5) + '"/></g>' +
      '<g fill="#4d0e1a" font-family="system-ui,sans-serif" font-size="16" font-weight="700" text-anchor="middle">' +
      '<text x="245" y="316">' + w + ' cm</text><text transform="translate(56 150) rotate(-90)">' + h + ' cm</text></g>';
    svg.innerHTML = s;
    svg.setAttribute('aria-label','Vista interna del serramento, '+w+' per '+h+' cm. '+settings.map((leaf,i)=>'Anta '+(i+1)+' '+leaf.type).join(', ')+(external ? '. Colore esterno '+external : ''));
  }
  window.drawTreeWindow=drawTreeWindow;
})();

(() => {
  const config = window.QUOTE_PRICES;
  const form = document.getElementById('quote-form');
  const items = document.getElementById('quote-items');
  const template = document.getElementById('quote-item-template');
  const add = document.getElementById('quote-add');
  const result = document.getElementById('quote-result');
  const contact = document.getElementById('quote-contact');
  const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const decimal = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 });
  document.getElementById('quote-demo').hidden = !config.demo;
  const histories = new WeakMap();
  const groups = () => Array.from(items.querySelectorAll('.quote-item'));
  const openingLabel = n => n === 0 ? 'fissa' : n + (n === 1 ? ' anta apribile' : ' ante apribili');

  function setupMeasureHistory(group) {
    const width = group.querySelector('[name="width"]');
    const height = group.querySelector('[name="height"]');
    const reset = group.querySelector('.quote-reset');
    const undo = group.querySelector('.quote-undo');
    const redo = group.querySelector('.quote-redo');
    const defaults = [width.defaultValue, height.defaultValue];
    const read = () => width.checkValidity() && height.checkValidity() ? [width.value, height.value] : null;
    const entries = [defaults.slice()];
    let position = 0;
    const same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
    const refresh = () => {
      const current = read();
      const pending = !same(current, entries[position]);
      undo.disabled = !pending && position === 0;
      redo.disabled = pending || position >= entries.length - 1;
      reset.disabled = same(current, defaults);
    };
    const commit = () => {
      const current = read();
      if (current && !same(current, entries[position])) {
        entries.splice(position + 1);
        entries.push(current);
        position++;
      }
      refresh();
    };
    const apply = () => {
      [width.value, height.value] = entries[position];
      refresh();
      update();
    };
    reset.addEventListener('click', () => {
      commit();
      [width.value, height.value] = defaults;
      commit();
      update();
    });
    undo.addEventListener('click', () => {
      if (!read()) { apply(); return; }
      commit();
      if (position > 0) position--;
      apply();
    });
    redo.addEventListener('click', () => {
      if (same(read(), entries[position]) && position < entries.length - 1) position++;
      apply();
    });
    group.addEventListener('input', event => { if (event.target === width || event.target === height) refresh(); });
    group.addEventListener('change', event => { if (event.target === width || event.target === height) commit(); });
    histories.set(group, { commit });
    refresh();
  }
  function syncLeafSettings(group, count) {
    const list = group.querySelector('.quote-leaf-list');
    const countField = group.querySelector('[name="tiltCount"]');
    const status = group.querySelector('.quote-leaf-status');
    group.querySelector('.quote-fixed-note').hidden = count > 0;
    if (countField.options.length !== count + 1) {
      const previous = Math.min(count, Number(countField.value) || 0);
      countField.replaceChildren();
      for (let i = 0; i <= count; i++) {
        const option = document.createElement('option');
        option.value = String(i);
        option.textContent = i === 0 ? '0 · Nessuna' : String(i);
        countField.append(option);
      }
      countField.value = String(previous);
    }
    const desired = Number(countField.value) || 0;
    while (list.children.length > count) list.lastElementChild.remove();
    while (list.children.length < count) {
      const index = list.children.length;
      const row = document.createElement('div');
      row.className = 'quote-leaf-row';
      const label = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.name = 'tiltLeaf' + index;
      label.append(check, document.createTextNode('Anta ' + (index + 1) + ' con ribalta'));
      const sideLabel = document.createElement('label');
      sideLabel.append(document.createTextNode('Cerniere anta ' + (index + 1)));
      const side = document.createElement('select');
      side.name = 'tiltSide' + index;
      for (const [value, text] of [['left','Sinistra'], ['right','Destra']]) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        side.append(option);
      }
      side.value = index % 2 === 0 ? 'right' : 'left';
      sideLabel.append(side);
      row.append(label, sideLabel);
      list.append(row);
    }
    let selected = 0;
    const settings = Array.from(list.children).map(row => {
      const check = row.querySelector('input');
      const side = row.querySelector('select');
      if (check.checked && selected >= desired) check.checked = false;
      if (check.checked) selected++;
      side.disabled = !check.checked;
      return { tilt: check.checked, side: side.value };
    });
    Array.from(list.children).forEach(row => {
      const check = row.querySelector('input');
      check.disabled = !check.checked && selected >= desired;
    });
    const incomplete = selected !== desired;
    status.textContent = desired === 0 ? 'Nessuna anta con ribalta.' : selected + ' di ' + desired + ' ante selezionate.' + (incomplete ? ' Seleziona le ante mancanti.' : ' Puoi cambiare scelta deselezionando un’anta.');
    status.classList.toggle('is-incomplete', incomplete);
    return { settings, complete: !incomplete };
  }
  let drawingId = 0;
  function drawWindow(group, settings) {
    const svg = group.querySelector('.quote-drawing');
    const widthField = group.querySelector('[name="width"]');
    const heightField = group.querySelector('[name="height"]');
    const leaves = settings.length;
    group.querySelectorAll('.quote-preset').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.width) === Number(widthField.value) && Number(button.dataset.height) === Number(heightField.value)));
    });
    if (!widthField.checkValidity() || !heightField.checkValidity()) {
      svg.innerHTML = '<text x="220" y="170" text-anchor="middle" fill="#434d37" font-size="16">Inserisci misure valide</text>';
      svg.setAttribute('aria-label', 'Inserisci misure valide per vedere il disegno');
      return;
    }
    const w = Number(widthField.value), h = Number(heightField.value);
    const scale = Math.min(264 / w, 210 / h);
    const dw = w * scale, dh = h * scale;
    const x = 245 - dw / 2, y = 150 - dh / 2;
    const right = x + dw, bottom = y + dh;
    const material = group.querySelector('[name="material"]').value;
    const finishes = {
      standard: ['#596268','#aeb6ba','#454d52','#737d83'],
      termico: ['#46535a','#9caeb6','#333e44','#697880'],
      legno: ['#805533','#c39a6a','#5b3821','#a97548'],
      pvc: ['#d4d7d2','#ffffff','#a6aaa5','#e8ebe6']
    };
    const ral = window.QuoteColors.get(group.querySelector('[name="ral"]').value);
    const woodKey = group.querySelector('[name="wood"]').value;
    const wood = window.QuoteWood.get(woodKey);
    const shade = (hex, target, amount) => {
      const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
      return '#' + rgb.map(c => Math.round(c + (target - c) * amount).toString(16).padStart(2, '0')).join('');
    };
    const f = wood ? [wood.base, wood.light, wood.dark, wood.base] : ral ? [ral.hex, shade(ral.hex, 255, .35), shade(ral.hex, 0, .35), shade(ral.hex, 255, .12)] : (finishes[material] || finishes.standard);
    const id = 'win' + (++drawingId);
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
      const hx = hingeRight ? px + panelWidth - rail/2 : px + rail/2;
      const handleX = hingeRight ? px + rail/2 : px + panelWidth - rail/2;
      if (panelWidth > 13 && innerHeight > 30) {
        for (const fraction of [.22,.78]) {
          s += '<rect x="' + (hx-2) + '" y="' + (py+innerHeight*fraction-5) + '" width="4" height="10" rx="1.8" fill="url(#' + id + 'metal)" stroke="' + f[2] + '" stroke-width=".7"/>';
        }
        s += '<rect x="' + (handleX-2.8) + '" y="' + (py+innerHeight*.47-5) + '" width="5.6" height="11" rx="2" fill="url(#' + id + 'metal)" stroke="#4a5558" stroke-width=".7"/>' +
          '<path d="M' + handleX + ' ' + (py+innerHeight*.47) + ' v10" stroke="#46535b" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M' + handleX + ' ' + (py+innerHeight*.47) + ' v9" stroke="#e6ecee" stroke-width="1.6" stroke-linecap="round"/>';
      }
      const hinge = hingeRight ? gx+gw : gx, tip = hingeRight ? gx : gx+gw;
      s += '<path d="M' + hinge + ' ' + gy + ' L' + tip + ' ' + (gy+gh/2) + ' L' + hinge + ' ' + (gy+gh) + '" stroke="#6e1526" stroke-width="1.4" stroke-dasharray="4 4" fill="none" opacity=".85"/>';
      if (leaf.tilt) {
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
    const selected = settings.map((leaf, i) => leaf.tilt ? 'anta ' + (i + 1) + ' con cerniere a ' + (leaf.side === 'right' ? 'destra' : 'sinistra') : '').filter(Boolean);
    svg.setAttribute('aria-label', 'Vista interna, ' + openingLabel(leaves) + ', ' + (selected.length ? 'ribalta su ' + selected.join(', ') : 'senza ribalta') + ', ' + (wood ? 'Effetto legno '+wood.name : window.QuoteColors.label(group.querySelector('[name="ral"]').value)) + ', larga ' + w + ' cm e alta ' + h + ' cm');
  }
  function update() {
    let total = 0, area = 0, count = 0, valid = true, incompleteLeaves = false, incompleteBicolor = false;
    const details = [];
    groups().forEach((group, index) => {
      group.querySelector('.quote-number').textContent = index + 1;
      const leaves = Number(group.querySelector('[name="opening"]').value);
      if (!Number.isInteger(leaves) || leaves < 0 || leaves > 4) { valid = false; return; }
      const leafState = syncLeafSettings(group, leaves);
      const settings = leafState.settings;
      if (!leafState.complete) incompleteLeaves = true;
      drawWindow(group, settings);
      group.querySelector('.quote-remove').disabled = groups().length === 1;
      if (!Array.from(group.querySelectorAll('input,select')).every(field => field.checkValidity())) { valid = false; return; }
      const width = Number(group.querySelector('[name="width"]').value);
      const height = Number(group.querySelector('[name="height"]').value);
      const quantity = Number(group.querySelector('[name="quantity"]').value);
      const material = config.materials[group.querySelector('[name="material"]').value];
      if (!material || !Number.isFinite(material.rate) || material.rate < 0) { valid = false; return; }
      const selected = settings.map((leaf, i) => leaf.tilt ? 'anta ' + (i + 1) + ' con cerniere a ' + (leaf.side === 'right' ? 'destra' : 'sinistra') : '').filter(Boolean);
      const unitArea = width * height / 10000;
      area += unitArea * quantity;
      count += quantity;
      total += (Math.max(unitArea, config.minAreaPerWindow) * material.rate + Math.max(0, leaves - 1) * (config.extraOpeningLeaf || 0) + selected.length * (config.extraTiltLeaf || 0)) * quantity;
      const wood = window.QuoteWood.get(group.querySelector('[name="wood"]').value);
      const finish = window.QuoteBicolor.describe(group);
      if (!finish.complete) incompleteBicolor = true;
      details.push(quantity + ' × ' + material.label + ', ' + finish.text + ', ' + width + ' × ' + height + ' cm, ' + openingLabel(leaves) + ', ' + (selected.length ? 'ribalta su ' + selected.join(', ') + ' (vista interna)' : 'senza ribalta'));
    });
    add.disabled = groups().length >= 10;
    if (incompleteBicolor) {
      result.textContent = 'Per il bicolore scegli la finitura interna ed esterna.';
      contact.removeAttribute('href');
      contact.setAttribute('aria-disabled', 'true');
      return;
    }
    if (incompleteLeaves) {
      result.textContent = 'Seleziona tutte le ante con ribalta richieste per completare la stima.';
      contact.removeAttribute('href');
      contact.setAttribute('aria-disabled', 'true');
      return;
    }
    if (!valid) {
      result.textContent = 'Completa le misure e le quantità nei limiti indicati.';
      contact.removeAttribute('href');
      contact.setAttribute('aria-disabled', 'true');
      return;
    }
    result.replaceChildren();
    const meta = document.createElement('p');
    meta.textContent = count + ' finestre · ' + decimal.format(area) + ' m² totali';
    const price = document.createElement('p');
    price.className = 'quote-total';
    price.textContent = euro.format(total);
    result.append(meta, price);
    const message = 'Buongiorno, vorrei un preventivo per queste finestre:\n' + details.join('\n') +
      '\nSuperficie totale: ' + decimal.format(area) + ' m².' +
      (config.demo ? '' : '\nStima online: ' + euro.format(total) + ' (IVA e posa escluse).');
    contact.href = 'https://wa.me/393289425169?text=' + encodeURIComponent(message);
    contact.removeAttribute('aria-disabled');
  }

  function appendGroup() {
    const group = template.content.firstElementChild.cloneNode(true);
    const select = group.querySelector('[name="material"]');
    Object.entries(config.materials).forEach(([key, material]) => {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = material.label;
      select.append(option);
    });
    group.querySelector('.quote-remove').addEventListener('click', () => { group.remove(); update(); });
    group.querySelectorAll('.quote-preset').forEach(button => {
      button.addEventListener('click', () => {
        group.querySelector('[name="width"]').value = button.dataset.width;
        group.querySelector('[name="height"]').value = button.dataset.height;
        histories.get(group).commit();
        update();
      });
    });
    setupMeasureHistory(group);
    window.QuoteBicolor.setup(group);
    window.QuoteColors.setup(group, update);
    items.append(group);
    update();
    return group;
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  add.addEventListener('click', () => { if (groups().length < 10) appendGroup().querySelector('input').focus(); });
  appendGroup();
})();

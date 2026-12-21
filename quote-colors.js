// RAL reference codes and approximate screen colors from SAGAIO/ral-colorpicker (MIT).
// https://github.com/flaird/ral-colorpicker
(() => {
  const colors = window.RAL_CLASSIC;
  const names = {
    '1001':'Beige','1013':'Bianco perla','1015':'Avorio chiaro','1018':'Giallo zinco',
    '1023':'Giallo traffico','2004':'Arancione puro','2017':'Arancione RAL','3000':'Rosso fuoco',
    '3003':'Rosso rubino','3004':'Rosso porpora','3005':'Rosso vino','3011':'Rosso marrone','3013':'Rosso pomodoro',
    '4005':'Lilla bluastro','5000':'Blu violetto','5002':'Blu oltremare','5005':'Blu segnale','5010':'Blu genziana',
    '5015':'Blu cielo','6005':'Verde muschio','6009':'Verde abete','6011':'Verde reseda','6039':'Verde fibra',
    '7012':'Grigio basalto','7015':'Grigio ardesia','7016':'Grigio antracite',
    '7021':'Grigio nero','7024':'Grigio grafite','7030':'Grigio pietra','7032':'Grigio ghiaia',
    '7035':'Grigio luce','7037':'Grigio polvere','7038':'Grigio agata','7040':'Grigio finestra',
    '7043':'Grigio traffico B','7044':'Grigio seta','7047':'Grigio tele 4',
    '8001':'Marrone ocra','8014':'Marrone seppia','8017':'Marrone cioccolato',
    '8019':'Marrone grigiastro','9001':'Bianco crema','9002':'Bianco grigio',
    '9003':'Bianco segnale','9004':'Nero segnale','9005':'Nero intenso',
    '9006':'Alluminio bianco','9007':'Alluminio grigio','9010':'Bianco puro',
    '9011':'Nero grafite','9012':'Bianco camera pulita','9016':'Bianco traffico','9017':'Nero traffico','9018':'Bianco papiro'
  };
  const families = ['','giallo beige','arancione','rosso','viola','blu','verde','grigio','marrone','bianco nero alluminio'];
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const label = code => code ? 'RAL ' + code + (names[code] ? ' · ' + names[code] : '') : 'Finitura da scegliere';
  const lookup = new Map(colors.map(color => [color.code, color]));
  window.QuoteColors = {
    standardCodes: ['6005','8017','1013','9010','9005','3003'],
    get: code => lookup.get(code),
    label,
    setup(group, onChange) {
      const field = group.querySelector('[name="ral"]');
      const woodField = group.querySelector('[name="wood"]');
      const toggle = group.querySelector('.quote-color-toggle');
      const picker = group.querySelector('.quote-color-picker');
      const search = group.querySelector('.quote-color-search');
      const grid = group.querySelector('.quote-color-grid');
      const current = group.querySelector('.quote-color-name');
      const chip = group.querySelector('.quote-color-chip');
      const count = group.querySelector('.quote-color-count');
      let rendered = false;
      const buttons = [];
      function select(code, wood = '') {
        field.value = code;
        woodField.value = wood;
        const finish = window.QuoteWood.get(wood);
        current.textContent = finish ? 'Effetto legno · ' + finish.name : code ? label(code) : 'Seleziona una finitura';
        chip.style.backgroundColor = finish?.base || lookup.get(code)?.hex || '#aeb6ba';
        chip.style.backgroundImage = finish ? window.QuoteWood.image(wood) : '';
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.code === code)));
        group.dispatchEvent(new Event('quote-color-change'));
        onChange();
      }
      function filter() {
        const query = normalize(search.value).replace(/^ral\s*/, '');
        let visible = 0;
        buttons.forEach(button => {
          const matches = !query || button.dataset.search.includes(query);
          button.hidden = !matches;
          if (matches) visible++;
        });
        count.textContent = visible + ' colori visualizzati';
      }
      function render() {
        if (rendered) return;
        rendered = true;
        const fragment = document.createDocumentFragment();
        colors.forEach(({code, hex}) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'quote-color-option';
          button.dataset.code = code;
          button.dataset.search = normalize(code + ' ral ' + (names[code] || '') + ' ' + families[code[0]]);
          button.title = label(code);
          button.setAttribute('aria-label', label(code));
          button.setAttribute('aria-pressed', String(field.value === code));
          const swatch = document.createElement('span');
          swatch.className = 'quote-color-swatch';
          swatch.style.backgroundColor = hex;
          swatch.setAttribute('aria-hidden', 'true');
          const text = document.createElement('span');
          text.textContent = code;
          button.append(swatch, text);
          button.addEventListener('click', () => select(code));
          buttons.push(button);
          fragment.append(button);
        });
        grid.append(fragment);
        filter();
      }
      toggle.addEventListener('click', () => {
        picker.hidden = !picker.hidden;
        toggle.setAttribute('aria-expanded', String(!picker.hidden));
        toggle.textContent = picker.hidden ? 'Apri la cartella RAL' : 'Chiudi la cartella RAL';
        if (!picker.hidden) render();
      });
      search.addEventListener('input', filter);
      group.querySelector('.quote-color-standard').addEventListener('click', () => select(''));
      if (!picker.hidden) render();
      window.QuoteWood.setup(group, wood => select('', wood));
      window.QuoteHarmony.setup(group, select);
    }
  };
})();

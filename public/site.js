(() => {
  'use strict';
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const groups = [];

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Clipboard API is missing on plain http and in some embedded browsers.
      const t = el('textarea', { value: text });
      t.style.position = 'fixed';
      document.body.append(t);
      t.select();
      const ok = document.execCommand('copy');
      t.remove();
      return ok;
    }
  }

  function setupTabs(box) {
    const panels = [...box.querySelectorAll('.panel')];
    const bar = el('div', { className: 'bar' });
    const tabs = [];
    let current = 0;

    const select = (i) => {
      current = i;
      panels.forEach((p, j) => { p.hidden = j !== i; });
      tabs.forEach((t, j) => {
        t.setAttribute('aria-selected', String(j === i));
        t.tabIndex = j === i ? 0 : -1;
      });
    };

    // Picking a language switches every example, and keeps this one in place.
    const pick = (i) => {
      const before = box.getBoundingClientRect().top;
      const lang = panels[i].dataset.lang;
      groups.forEach((g) => g(lang));
      window.scrollBy({ top: box.getBoundingClientRect().top - before, behavior: 'instant' });
    };

    if (panels.length > 1) {
      const list = el('div');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', box.dataset.label);
      panels.forEach((p, i) => {
        const t = el('button', { type: 'button', id: p.id + '-tab', textContent: p.dataset.lang });
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-controls', p.id);
        p.setAttribute('role', 'tabpanel');
        p.setAttribute('aria-labelledby', t.id);
        t.addEventListener('click', () => pick(i));
        t.addEventListener('keydown', (ev) => {
          const n = panels.length;
          const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[ev.key];
          if (next === undefined) return;
          ev.preventDefault();
          pick(next);
          tabs[next].focus({ preventScroll: true });
        });
        tabs.push(t);
        list.append(t);
      });
      bar.append(list);
      groups.push((lang) => {
        const i = panels.findIndex((p) => p.dataset.lang === lang);
        if (i >= 0) select(i);
      });
      box.classList.add('ready');
    }

    const btn = el('button', { type: 'button', className: 'copy', textContent: 'Copy' });
    btn.setAttribute('aria-label', 'Copy ' + box.dataset.label);
    const status = el('span', { className: 'skip' });
    status.setAttribute('role', 'status');
    let timer;
    btn.addEventListener('click', async () => {
      const ok = await copy(panels[current].querySelector('code').textContent);
      btn.textContent = ok ? 'Copied' : 'Copy failed';
      status.textContent = ok ? 'Copied' : 'Copy failed. Select the code and copy it by hand.';
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = 'Copy'; status.textContent = ''; }, 2000);
    });
    bar.append(btn, status);
    box.prepend(bar);
    select(0);
  }

  function setupBuilder(root) {
    const apis = window.ENDPOINTS;
    const apiSel = el('select', {}, ...apis.map((a, i) => new Option(a.name, i)));
    const epSel = el('select');
    const inputs = el('div', { className: 'fields wide' });
    const fields = el('div', { className: 'fields' },
      el('label', { className: 'wide' }, 'API', apiSel),
      el('label', { className: 'wide' }, 'Endpoint', epSel),
      inputs);
    const out = {};
    const box = el('div', { className: 'code' });
    box.dataset.label = 'built request';
    for (const lang of ['curl', 'JavaScript', 'Python']) {
      out[lang] = el('code');
      const p = el('div', { className: 'panel', id: 'builder-' + lang.toLowerCase() }, el('pre', { tabIndex: 0 }, out[lang]));
      p.dataset.lang = lang;
      box.append(p);
    }
    root.append(el('div', { className: 'build' }, fields, box));

    // encodeURIComponent leaves single quotes alone, which would break the quoted snippets.
    const enc = (s) => encodeURIComponent(s).replace(/'/g, '%27');
    let ep;

    function render() {
      const host = apis[apiSel.value].host;
      const query = [...inputs.querySelectorAll('[data-q]')]
        .filter((i) => i.value.trim())
        .map((i) => i.dataset.q + '=' + enc(i.value.trim())).join('&');
      const url = 'https://' + host + ep.p + (query ? '?' + query : '');
      let body = '';
      if (ep.b) {
        const list = inputs.querySelector('[data-body]').value.split(/[\s,]+/).filter(Boolean).slice(0, ep.bm);
        // Escaped so the JSON is safe inside single quotes in all three languages.
        body = JSON.stringify({ domains: list.map((d) => d.replace(/['"\\]/g, '')) });
      }
      out.curl.textContent = [
        `curl ${body ? '-X POST ' : ''}'${url}'`,
        "  -H 'X-RapidAPI-Key: YOUR_RAPIDAPI_KEY'",
        `  -H 'X-RapidAPI-Host: ${host}'`,
        ...(body ? ["  -H 'Content-Type: application/json'", `  -d '${body}'`] : [])
      ].join(' \\\n');
      out.JavaScript.textContent = [
        `const res = await fetch('${url}', {`,
        ...(body ? ["  method: 'POST',"] : []),
        '  headers: {',
        "    'X-RapidAPI-Key': 'YOUR_RAPIDAPI_KEY',",
        `    'X-RapidAPI-Host': '${host}'${body ? ',' : ''}`,
        ...(body ? ["    'Content-Type': 'application/json'"] : []),
        body ? '  },' : '  }',
        ...(body ? [`  body: '${body}'`] : []),
        '});',
        'if (!res.ok) throw new Error(`HTTP ${res.status}`);',
        'console.log(await res.json());'
      ].join('\n');
      out.Python.textContent = [
        'import json',
        'from urllib.request import Request, urlopen',
        '',
        `req = Request('${url}', headers={`,
        "    'X-RapidAPI-Key': 'YOUR_RAPIDAPI_KEY',",
        `    'X-RapidAPI-Host': '${host}',`,
        ...(body ? ["    'Content-Type': 'application/json',"] : []),
        body ? `}, data=b'${body}')` : '})',
        'with urlopen(req, timeout=60) as res:',
        '    print(json.dumps(json.load(res), indent=2))'
      ].join('\n');
    }

    function loadEndpoint() {
      ep = apis[apiSel.value].e[epSel.value];
      inputs.replaceChildren(...ep.q.map((q) => {
        const input = q.o
          ? el('select', {}, new Option('Default', ''), ...q.o.map((o) => new Option(o, o)))
          : el('input', { type: q.t || 'text', autocomplete: 'off', spellcheck: false });
        if (q.t) input.min = q.n === 'offset' ? 0 : 1;
        if (q.max) input.max = q.max;
        input.value = q.v;
        input.required = !!q.r;
        input.dataset.q = q.n;
        return el('label', q.r ? { className: 'wide' } : {}, q.n + (q.r ? ' (required)' : ''), input);
      }));
      if (ep.b) {
        const input = el('input', { type: 'text', value: ep.b.join(', '), autocomplete: 'off', spellcheck: false });
        input.dataset.body = '';
        inputs.prepend(el('label', { className: 'wide' }, `domains (up to ${ep.bm}, comma separated)`, input));
      }
      render();
    }

    function loadApi() {
      epSel.replaceChildren(...apis[apiSel.value].e.map((x, i) => new Option(x.m + ' ' + x.p, i)));
      loadEndpoint();
    }

    apiSel.addEventListener('change', loadApi);
    epSel.addEventListener('change', loadEndpoint);
    inputs.addEventListener('input', render);
    loadApi();
    setupTabs(box);
  }

  document.querySelectorAll('[data-tabs]').forEach(setupTabs);
  const root = document.getElementById('builder');
  if (root && window.ENDPOINTS) setupBuilder(root);
})();

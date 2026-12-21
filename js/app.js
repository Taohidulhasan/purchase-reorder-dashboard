(function () {
  const DAY = 864e5;
  const TODAY = new Date();
  TODAY.setHours(0, 0, 0, 0);
  const d = (off) => new Date(TODAY.getTime() + off * DAY);
  const iso = (dt) =>
    [
      dt.getFullYear(),
      String(dt.getMonth() + 1).padStart(2, '0'),
      String(dt.getDate()).padStart(2, '0'),
    ].join('-');
  const fmtD = (dt) => dt.toLocaleDateString('en-IE', { day: 'numeric', month: 'short' });
  const fmtDY = (dt) => dt.toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' });
  const money = (v, cur) => {
    try {
      return new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: cur || 'EUR',
        maximumFractionDigits: 0,
      }).format(v);
    } catch (e) {
      return (cur || '') + ' ' + Math.round(v);
    }
  };
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const wk = (days) => (days === Infinity ? '∞' : (days / 7).toFixed(1) + ' wk');

  /* ---------- sample data (all fictitious) ---------- */
  function wave(base, trend, seed) {
    // 12 weeks oldest -> newest
    const out = [];
    for (let i = 0; i < 12; i++) {
      const t = 1 + (trend * (i - 5.5)) / 11;
      const n = Math.sin(seed * 7 + i * 1.9) * 0.12;
      out.push(Math.max(0, Math.round(base * t * (1 + n))));
    }
    return out;
  }
  function sample() {
    const suppliers = [
      {
        code: 'SUNDF01',
        name: 'Sundarban Frozen Exports',
        email: 'orders@sundarban-frozen.example',
        cur: 'USD',
        terms: 30,
        country: 'Bangladesh',
      },
      {
        code: 'MEKAQ01',
        name: 'Mekong Aqua Foods',
        email: 'sales@mekong-aqua.example',
        cur: 'USD',
        terms: 45,
        country: 'Vietnam',
      },
      {
        code: 'GANGT01',
        name: 'Ganges Grain Traders',
        email: 'export@ganges-grain.example',
        cur: 'USD',
        terms: 30,
        country: 'India',
      },
      {
        code: 'NORTH01',
        name: 'Northfield Asian Foods UK',
        email: 'trade@northfield-foods.example',
        cur: 'GBP',
        terms: 30,
        country: 'UK',
      },
      {
        code: 'BALTP01',
        name: 'Baltic Poultry',
        email: 'orders@baltic-poultry.example',
        cur: 'EUR',
        terms: 14,
        country: 'Poland',
      },
    ];
    const P = (
      code,
      name,
      cat,
      pack,
      sup,
      cost,
      inStock,
      alloc,
      onOrder,
      caseQty,
      lead,
      maxCover,
      base,
      trend,
      seed,
    ) => ({
      code,
      name,
      cat,
      pack,
      supplier: sup,
      cost,
      inStock,
      allocated: alloc,
      onOrder,
      caseQty,
      leadWeeks: lead,
      maxCoverWeeks: maxCover,
      weekly: wave(base, trend, seed),
    });
    const products = [
      P(
        'FF-RUI-1K',
        'Rui fish whole',
        'Frozen',
        '1kg × 10',
        'SUNDF01',
        24.5,
        150,
        10,
        0,
        50,
        5,
        16,
        70,
        0.15,
        1,
      ),
      P(
        'FF-HIL-1K',
        'Hilsa fish whole',
        'Frozen',
        '1kg × 10',
        'SUNDF01',
        58,
        1150,
        20,
        0,
        50,
        5,
        16,
        18,
        -0.1,
        2,
      ),
      P(
        'FF-TIL-800',
        'Tilapia whole',
        'Frozen',
        '800g × 10',
        'MEKAQ01',
        19.8,
        520,
        15,
        0,
        100,
        7,
        20,
        45,
        0.05,
        3,
      ),
      P(
        'FF-PAN-FIL',
        'Pangasius fillet',
        'Frozen',
        '1kg × 10',
        'MEKAQ01',
        21.2,
        860,
        0,
        0,
        100,
        7,
        20,
        28,
        -0.35,
        4,
      ),
      P(
        'FF-PRW-26',
        'Black tiger prawn 26/30',
        'Frozen',
        '1kg × 10',
        'SUNDF01',
        96,
        95,
        10,
        120,
        20,
        5,
        14,
        30,
        0.1,
        5,
      ),
      P('DR-BAS-5K', 'Basmati rice', 'Dry', '5kg × 4', 'GANGT01', 22.4, 560, 20, 0, 100, 8, 26, 55, 0.05, 6),
      P('DR-LEN-2K', 'Red lentils', 'Dry', '2kg × 10', 'GANGT01', 17.9, 210, 0, 0, 100, 8, 26, 40, 0.1, 7),
      P('DR-GHE-1K', 'Pure ghee', 'Dry', '1kg × 12', 'NORTH01', 84, 45, 0, 0, 10, 2, 10, 32, 0.05, 8),
      P('DR-CHI-400', 'Chilli powder', 'Dry', '400g × 20', 'GANGT01', 31, 380, 0, 0, 50, 8, 26, 22, 0, 9),
      P('DR-RSG-1K', 'Rasgulla tin', 'Dry', '1kg × 12', 'NORTH01', 27.5, 150, 10, 0, 20, 2, 10, 35, 0.5, 10),
      P('FF-PGN-4', 'Whole pigeon', 'Frozen', '4 pcs × 10', 'BALTP01', 38, 25, 0, 0, 20, 3, 10, 12, 0.1, 11),
      P(
        'FF-RUI-STK',
        'Rui fish steak cut',
        'Frozen',
        '1kg × 10',
        'SUNDF01',
        29,
        300,
        0,
        0,
        50,
        5,
        16,
        20,
        0,
        12,
      ),
      P('DR-MUS-1L', 'Mustard oil', 'Dry', '1L × 12', 'GANGT01', 19.5, 900, 0, 0, 50, 8, 26, 14, -0.1, 13),
      P('FF-BOAL-1K', 'Boal fish', 'Frozen', '1kg × 10', 'SUNDF01', 44, 12, 0, 0, 20, 5, 16, 6, 0, 14),
      P('DR-PUF-500', 'Puffed rice', 'Dry', '500g × 20', 'GANGT01', 9.5, 60, 0, 0, 50, 8, 26, 0, 0, 15),
    ];
    products.find((p) => p.code === 'DR-PUF-500').weekly = [2, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0];
    const requests = [
      {
        id: 'R-1027',
        date: iso(d(-26)),
        supplier: 'MEKAQ01',
        lines: [
          { code: 'FF-TIL-800', qty: 800 },
          { code: 'FF-PAN-FIL', qty: 600 },
        ],
        status: 'complete',
        po: 'PO-2026-0409',
      },
      {
        id: 'R-1031',
        date: iso(d(-9)),
        supplier: 'SUNDF01',
        lines: [
          { code: 'FF-PRW-26', qty: 120 },
          { code: 'FF-HIL-1K', qty: 0 },
        ],
        status: 'sent',
        po: 'PO-2026-0418',
      },
      {
        id: 'R-1034',
        date: iso(d(-1)),
        supplier: 'NORTH01',
        lines: [{ code: 'DR-GHE-1K', qty: 60 }],
        status: 'pending',
        auto: true,
      },
    ];
    requests[1].lines = [{ code: 'FF-PRW-26', qty: 120 }];
    const pos = [
      {
        no: 'PO-2026-0402',
        supplier: 'BALTP01',
        amount: 4120,
        cur: 'EUR',
        pay: iso(d(-7)),
        status: 'paid',
        sage: true,
      },
      {
        no: 'PO-2026-0409',
        supplier: 'MEKAQ01',
        amount: 28560,
        cur: 'USD',
        pay: iso(d(23)),
        status: 'in transit',
        sage: true,
      },
      {
        no: 'PO-2026-0418',
        supplier: 'SUNDF01',
        amount: 11520,
        cur: 'USD',
        pay: iso(d(30)),
        status: 'confirmed',
        sage: false,
      },
    ];
    const inbox = [
      {
        id: 'M1',
        from: 'SUNDF01',
        received: iso(d(0)) + ' 09:12',
        kind: 'Proforma invoice',
        subject: 'PI-5521 for PO-2026-0418 (black tiger prawn)',
        facts: { Ref: 'PI-5521', PO: 'PO-2026-0418', Amount: money(11520, 'USD'), Due: fmtD(d(30)) },
        target: 'Supplier account: purchase invoice',
        status: 'new',
      },
      {
        id: 'M2',
        from: 'GANGT01',
        received: iso(d(0)) + ' 10:40',
        kind: 'Price change',
        subject: 'Price revision from 1 January: red lentils and basmati',
        facts: { 'Red lentils': '17.90 → 18.95 USD (+5.9%)', 'Basmati rice': '22.40 → 23.10 USD (+3.1%)' },
        target: 'Product records: cost price',
        status: 'new',
      },
      {
        id: 'M3',
        from: 'MEKAQ01',
        received: iso(d(0)) + ' 11:05',
        kind: 'Shipping notice',
        subject: 'PO-2026-0409 shipped, container DEMO 000123-4',
        facts: { PO: 'PO-2026-0409', ETA: 'Main port, ' + fmtD(d(19)), Cases: '1,400' },
        target: 'Purchase order: expected delivery date',
        status: 'new',
      },
      {
        id: 'M4',
        from: 'NORTH01',
        received: iso(d(0)) + ' 12:30',
        kind: 'Stock offer',
        subject: 'Rasgulla and gulab jamun: festive allocation available',
        facts: { Offer: 'Rasgulla 1kg × 12 at 26.20 GBP, min 40 cases', Valid: 'until ' + fmtD(d(6)) },
        target: 'For your decision only (no Sage update)',
        status: 'new',
      },
    ];
    const thirdParty = [
      {
        store: 'Southgate Cold Store',
        email: 'bookings@southgate-cold.example',
        code: 'FF-PGN-4',
        qty: 80,
        counted: iso(d(-3)),
      },
      {
        store: 'Southgate Cold Store',
        email: 'bookings@southgate-cold.example',
        code: 'FF-RUI-1K',
        qty: 60,
        counted: iso(d(-3)),
      },
      {
        store: 'Eastside Cold Storage',
        email: 'stock@eastside-cold.example',
        code: 'FF-HIL-1K',
        qty: 300,
        counted: iso(d(-10)),
      },
    ];
    const missing = [
      {
        date: iso(d(-7)),
        code: 'FF-PGN-4',
        ref: 'PO-2026-0402 delivery',
        qty: 10,
        reason: 'Short shipped',
        supplier: 'BALTP01',
      },
      {
        date: iso(d(-3)),
        code: 'FF-TIL-800',
        ref: 'PO-2026-0409 part 1',
        qty: 5,
        reason: 'Damaged in transit',
        supplier: 'MEKAQ01',
      },
      {
        date: iso(d(-2)),
        code: 'DR-GHE-1K',
        ref: 'Customer orders this week',
        qty: 18,
        reason: 'Out of stock (lost sale)',
        supplier: 'NORTH01',
      },
      {
        date: iso(d(-1)),
        code: 'FF-BOAL-1K',
        ref: 'Customer orders this week',
        qty: 7,
        reason: 'Out of stock (lost sale)',
        supplier: 'SUNDF01',
      },
    ];
    return {
      v: 1,
      settings: { safety: 7, target: 6 },
      suppliers,
      products,
      requests,
      pos,
      inbox,
      thirdParty,
      missing,
      build: {},
      seq: { req: 1035, po: 421 },
      source: 'sample',
    };
  }

  /* ---------- state ---------- */
  const KEY = 'purchase-dashboard-demo-v1';
  let S;
  try {
    const raw = localStorage.getItem(KEY);
    S = raw ? JSON.parse(raw) : null;
  } catch (e) {
    S = null;
  }
  if (!S || S.v !== 1) S = sample();
  S.build = S.build || {};
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  };
  const OPEN_REQ = ['pending', 'approved', 'sent'];
  const NOSUP = '__none';
  let filter = 'action',
    supFilter = '',
    modalCtx = null,
    query = '',
    showN = '100',
    scope = 'urgent',
    bsup = '';
  try {
    bsup = localStorage.getItem('purchase-dashboard-bsup') || '';
  } catch (e) {}
  try {
    showN = localStorage.getItem('purchase-dashboard-showN') || '100';
  } catch (e) {}
  let radarN = '100';
  try {
    radarN = localStorage.getItem('purchase-dashboard-radarN') || '100';
  } catch (e) {}

  const sup = (c) =>
    S.suppliers.find((s) => s.code === c) || { code: c, name: c, email: '', cur: 'EUR', terms: 30 };
  const prod = (c) => S.products.find((p) => p.code === c) || { code: c, name: c, pack: '', cost: 0 };

  /* ---------- the reorder logic ---------- */
  function calc(p) {
    const w = p.weekly || [];
    const last = w.slice(-4),
      prev = w.slice(-8, -4);
    const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
    const l4 = avg(last),
      p4 = avg(prev);
    const weekly = prev.length ? 0.6 * l4 + 0.4 * p4 : l4;
    const daily = weekly / 7;
    const avail = Math.max(0, p.inStock - (p.allocated || 0));
    const pipe = avail + (p.onOrder || 0);
    const lead = Number(p.leadWeeks) || 0,
      leadDays = lead * 7,
      safety = Number(S.settings.safety) || 0;
    const coverDays = daily > 0 ? pipe / daily : Infinity;
    const runOut = coverDays === Infinity ? null : d(coverDays);
    const orderByDays = coverDays - leadDays - safety; // days from today
    const gapDays = Math.max(0, leadDays - coverDays);
    const trend = p4 > 0 ? (l4 - p4) / p4 : 0;
    const maxDays = (Number(p.maxCoverWeeks) || 0) * 7;
    const excess = daily > 0 && maxDays ? Math.max(0, Math.round(pipe - daily * maxDays)) : 0;
    const targetDays = (Number(S.settings.target) || 0) * 7;
    let need = daily * (leadDays + safety + targetDays) - pipe;
    const cm = Math.max(1, Number(p.caseQty) || 1);
    const suggested = need > 0 ? Math.ceil(need / cm) * cm : 0;
    let status = 'ok';
    const minW = Number(S.settings.minWeekly ?? 1);
    if (daily === 0 || weekly < minW) status = 'none';
    else if (orderByDays <= 0) status = 'now';
    else if (orderByDays <= 14) status = 'soon';
    else if (maxDays && coverDays > maxDays) status = 'over';
    return {
      weekly,
      daily,
      avail,
      pipe,
      coverDays,
      runOut,
      orderByDays,
      gapDays,
      trend,
      excess,
      suggested,
      status,
      maxDays,
      lead,
    };
  }
  const STATUS = {
    now: ['c-now', 'Order now'],
    soon: ['c-soon', 'Order soon'],
    over: ['c-over', 'Overstock'],
    ok: ['c-ok', 'OK'],
    none: ['c-grey', 'Slow / no sales'],
  };
  const chip = (s) => `<span class="chip ${STATUS[s][0]}">${STATUS[s][1]}</span>`;

  function timeline(c) {
    const H = 20,
      W = 190,
      sx = (v) => Math.min(W, Math.max(0, (v / H) * W));
    const cw = c.coverDays === Infinity ? H : c.coverDays / 7;
    const lw = c.lead + (Number(S.settings.safety) || 0) / 7;
    let s = `<svg class="tl" viewBox="0 0 ${W} 22" role="img" aria-label="Stock lasts ${wk(c.coverDays)}, lead time ${c.lead} weeks">`;
    s += `<rect x="0" y="7" width="${W}" height="8" rx="2" fill="var(--sunk)"/>`;
    s += `<rect x="0" y="7" width="${sx(cw)}" height="8" rx="2" fill="var(--ok)"/>`;
    if (lw > cw)
      s += `<rect x="${sx(cw)}" y="7" width="${sx(lw) - sx(cw)}" height="8" fill="var(--red)" opacity=".85"/>`;
    s += `<rect x="${Math.max(0, sx(c.lead) - 1)}" y="2" width="2" height="18" fill="var(--fg)"/>`;
    return s + '</svg>';
  }
  function whenTxt(c) {
    if (c.status === 'none')
      return (
        '<span class="muted">' +
        (c.weekly > 0
          ? 'Sells under ' + (S.settings.minWeekly ?? 1) + ' a week, not flagged'
          : 'No goods out in 8 weeks') +
        '</span>'
      );
    const o = c.orderByDays;
    if (o <= 0) {
      const late = -o / 7;
      return `<span class="late">${late < 0.15 ? 'Order today' : 'Should have ordered ' + late.toFixed(1) + ' wk ago'}</span><div class="small muted">Runs out ${fmtD(c.runOut)}${c.gapDays > 0 ? ' · ' + (c.gapDays / 7).toFixed(1) + ' wk without stock' : ''}</div>`;
    }
    if (o <= 14)
      return `<span class="soonTxt">Order by ${fmtD(d(o))}</span><div class="small muted">in ${Math.round(o)} days · runs out ${fmtD(c.runOut)}</div>`;
    if (c.coverDays === Infinity) return '<span class="muted">–</span>';
    return `Order by ${fmtD(d(o))}<div class="small muted">runs out ${fmtD(c.runOut)}</div>`;
  }

  /* ---------- render ---------- */
  function render() {
    const rows = S.products.map((p) => ({ p, c: calc(p) }));
    const openByCode = new Set(
      S.requests.filter((r) => OPEN_REQ.includes(r.status)).flatMap((r) => r.lines.map((l) => l.code)),
    );
    document.getElementById('asof').textContent =
      'Today ' +
      fmtDY(TODAY) +
      ' · ' +
      S.products.length +
      ' products · ' +
      S.suppliers.length +
      ' suppliers';
    document.getElementById('srcNote').innerHTML =
      S.source === 'sample'
        ? '<b>Demo data.</b> Every company, price and figure here is fictitious. Changes are saved in this browser only. You can also import Sage 50 CSV exports under Products &amp; lead times.'
        : '<b>Imported from Sage CSV</b> (' +
          esc(S.source) +
          '). Requests, POs and emails below are still demo examples.';
    document.getElementById('safety').value = S.settings.safety;
    document.getElementById('target').value = S.settings.target;
    document.getElementById('minW').value = S.settings.minWeekly ?? 1;

    // KPIs
    const n = (s) => rows.filter((r) => r.c.status === s).length;
    const pend = S.requests.filter((r) => r.status === 'pending').length;
    const sageTodo = S.pos.filter((p) => !p.sage).length + S.inbox.filter((m) => m.status === 'new').length;
    const miss = S.missing.filter((m) => !m.done).length;
    const groups = buildGroups(rows, openByCode);
    const K = [
      ['red', '#radar', n('now'), 'Order now'],
      ['amber', '#radar', n('soon'), 'Order within 2 weeks'],
      ['blue', '#stock', n('over'), 'Overstocked'],
      ['green', '#build', groups.filter((g) => g.code !== NOSUP).length, 'Supplier orders to build'],
      ['green', '#requests', pend, 'Orders to approve'],
      ['red', '#missing', miss, 'Missing items open'],
    ];
    document.getElementById('kpis').innerHTML = K.map(
      (k) => `<a class="kpi ${k[2] ? k[0] : ''}" href="${k[1]}"><b>${k[2]}</b><span>${k[3]}</span></a>`,
    ).join('');

    // radar
    const order = { now: 0, soon: 1, over: 2, ok: 3, none: 4 };
    let rr = rows
      .slice()
      .sort(
        (a, b) =>
          order[a.c.status] - order[b.c.status] ||
          Math.round(a.c.orderByDays / 7) - Math.round(b.c.orderByDays / 7) ||
          b.c.weekly * (b.p.cost || 0) - a.c.weekly * (a.p.cost || 0) ||
          b.c.weekly - a.c.weekly,
      );
    if (filter === 'action') rr = rr.filter((r) => r.c.status === 'now' || r.c.status === 'soon');
    const qq = query.trim().toLowerCase();
    const hit = (p) => !qq || (p.name + ' ' + p.code).toLowerCase().includes(qq);
    rr = rr.filter((r) => hit(r.p));
    const rtotal = rr.length;
    if (radarN !== 'all') rr = rr.slice(0, +radarN);
    document.getElementById('radarN').value = radarN;
    document.getElementById('radarCount').textContent = 'Showing ' + rr.length + ' of ' + rtotal;
    document
      .querySelectorAll('[data-filter]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === filter));
    document.getElementById('radarBody').innerHTML = rr.length
      ? rr
          .map(({ p, c }) => {
            const t = c.trend,
              tt =
                Math.abs(t) < 0.05
                  ? ''
                  : `<span class="${t > 0 ? 'trend-up' : 'trend-down'}">${t > 0 ? '▲' : '▼'} ${Math.round(Math.abs(t) * 100)}%</span>`;
            const tp = S.thirdParty
              .filter((x) => x.code === p.code && x.qty > 0)
              .reduce((a, x) => a + x.qty, 0);
            const inReq = openByCode.has(p.code);
            const act =
              c.status === 'now' || c.status === 'soon'
                ? inReq
                  ? '<span class="chip c-yellow">In an order</span>'
                  : `<a class="btn" href="#po-${esc(p.supplier || NOSUP)}" data-act="goSup" data-sup="${esc(p.supplier || NOSUP)}">Supplier order</a>`
                : '';
            return `<tr>
      <td><div class="name">${esc(p.name)}</div><div class="code">${esc(p.code)}${p.pack ? ' · ' + esc(p.pack) : ''}${p.supplier ? ' · ' + esc(sup(p.supplier).name) : ''}</div></td>
      <td class="n">${c.avail}${p.onOrder ? `<div class="small muted">+${p.onOrder} on order</div>` : ''}${tp ? `<div class="small muted">+${tp} at 3rd party</div>` : ''}</td>
      <td class="n">${c.weekly.toFixed(0)} <div class="small">${tt}</div></td>
      <td class="n">${wk(c.coverDays)}</td>
      <td class="n"><input class="lt" type="number" min="0" max="52" step="0.5" value="${p.leadWeeks}" data-edit="leadWeeks" data-code="${esc(p.code)}" aria-label="Lead time in weeks for ${esc(p.name)}"></td>
      <td class="hide-l">${timeline(c)}</td>
      <td>${chip(c.status)}<div style="margin-top:3px">${whenTxt(c)}</div></td>
      <td class="n">${c.suggested ? c.suggested + ' cs' : '–'}${c.suggested ? `<div class="small muted">${money(c.suggested * p.cost, sup(p.supplier).cur)}</div>` : ''}</td>
      <td>${act}</td></tr>`;
          })
          .join('')
      : '<tr><td colspan="9" class="empty">' +
        (qq ? 'No products match your search.' : 'Nothing needs ordering in the next two weeks.') +
        '</td></tr>';

    // build orders by supplier
    renderBuild(groups);

    // requests
    const rs = S.requests
      .slice()
      .sort(
        (a, b) =>
          ({ pending: 0, approved: 1, sent: 2, complete: 3, rejected: 4 })[a.status] -
            { pending: 0, approved: 1, sent: 2, complete: 3, rejected: 4 }[b.status] ||
          b.date.localeCompare(a.date),
      );
    const RS = {
      pending: ['c-soon', 'Waiting for approval'],
      approved: ['c-yellow', 'Approved · email drafted'],
      sent: ['c-over', 'Sent to supplier'],
      complete: ['c-ok', 'Received'],
      rejected: ['c-grey', 'Rejected'],
    };
    document.getElementById('reqBody').innerHTML =
      rs
        .map((r) => {
          const s = sup(r.supplier);
          const val = r.lines.reduce((a, l) => a + l.qty * prod(l.code).cost, 0);
          const cases = r.lines.reduce((a, l) => a + l.qty, 0);
          const lines =
            `<details class="lines"><summary>${r.lines.length} product${r.lines.length === 1 ? '' : 's'} · ${cases} cases</summary>` +
            r.lines
              .map((l) => {
                const pr = prod(l.code);
                return r.status === 'pending'
                  ? `<div class="lines">${esc(pr.name)} × <input class="lt" type="number" min="0" step="1" value="${l.qty}" data-reqqty="${esc(r.id)}" data-code="${esc(l.code)}" aria-label="Quantity of ${esc(pr.name)}"> cs</div>`
                  : `<div class="lines">${esc(pr.name)} × ${l.qty} cs</div>`;
              })
              .join('') +
            '</details>';
          let ap = '';
          const sheetBtn = `<button data-act="sheet" data-id="${r.id}">PO sheet</button>`;
          if (r.status === 'pending')
            ap = `<div class="acts"><button class="good" data-act="approve" data-id="${r.id}">Approve</button><button class="bad" data-act="reject" data-id="${r.id}">Reject</button>${sheetBtn}</div>`;
          else if (r.status === 'approved')
            ap = `<div class="acts"><button data-act="openMail" data-id="${r.id}">Open email</button>${sheetBtn}</div>`;
          else if (r.status === 'rejected') ap = '';
          else
            ap = `<div class="acts"><span class="small muted">${r.po ? esc(r.po) : ''}</span>${sheetBtn}</div>`;
          const done =
            r.status === 'rejected'
              ? ''
              : `<label class="inline"><input type="checkbox" data-act="complete" data-id="${r.id}" ${r.status === 'complete' ? 'checked' : ''} ${r.status === 'pending' ? 'disabled' : ''}> ${r.status === 'complete' ? 'Done' : 'Mark received'}</label>`;
          return `<tr><td class="num">${fmtD(new Date(r.date))}<div class="code">${esc(r.id)}${r.auto ? ' · auto' : ''}</div></td>
      <td><div class="name">${esc(s.name)}</div><div class="code">${esc(s.code)} · ${esc(s.country || '')}</div></td>
      <td class="small hide-m" style="user-select:all">${esc(s.email)}</td>
      <td>${lines}</td><td class="n">${money(val, s.cur)}</td>
      <td><span class="chip ${RS[r.status][0]}">${RS[r.status][1]}</span></td><td>${ap}</td><td>${done}</td></tr>`;
        })
        .join('') ||
      '<tr><td colspan="8" class="empty">No orders yet. Create one under Orders to build.</td></tr>';

    // POs
    const PS = {
      draft: 'c-yellow',
      confirmed: 'c-over',
      'in transit': 'c-soon',
      received: 'c-ok',
      paid: 'c-grey',
    };
    document.getElementById('poBody').innerHTML = S.pos
      .slice()
      .sort((a, b) => b.no.localeCompare(a.no))
      .map((p) => {
        const s = sup(p.supplier);
        const due = new Date(p.pay);
        const days = Math.round((due - TODAY) / DAY);
        return `<tr><td class="num"><b>${esc(p.no)}</b><div class="code">${esc(s.name)}</div><span class="chip ${PS[p.status] || 'c-grey'}">${esc(p.status)}</span></td><td class="n">${money(p.amount, p.cur)}</td>
    <td class="num">${fmtD(due)}<div class="small ${p.status !== 'paid' && days < 0 ? 'late' : 'muted'}">${p.status === 'paid' ? 'paid' : days < 0 ? Math.abs(days) + ' days overdue' : 'in ' + days + ' days'}</div></td>
    <td>${p.sage ? '<span class="chip c-ok">Entered in Sage</span>' : `<button data-act="sage" data-po="${esc(p.no)}">Mark entered</button>`}</td></tr>`;
      })
      .join('');
    const tot = {};
    S.pos.filter((p) => p.status !== 'paid').forEach((p) => (tot[p.cur] = (tot[p.cur] || 0) + p.amount));
    document.getElementById('poTotals').textContent =
      'Open: ' +
      Object.entries(tot)
        .map(([c, v]) => money(v, c))
        .join(' · ');

    // inbox
    const MS = {
      new: ['c-soon', 'Needs approval'],
      approved: ['c-ok', 'Approved · queued for Sage'],
      rejected: ['c-grey', 'Rejected'],
    };
    document.getElementById('inboxList').innerHTML =
      S.inbox
        .map((m) => {
          const s = sup(m.from);
          return `<div class="mail"><div style="min-width:0"><div class="meta">${esc(m.kind)} · ${esc(s.name)} &lt;${esc(s.email)}&gt; · ${esc(m.received)}</div>
      <div class="name">${esc(m.subject)}</div>
      <div class="facts">${Object.entries(m.facts)
        .map(([k, v]) => `<span><b>${esc(k)}:</b> ${esc(v)}</span>`)
        .join('')}</div>
      <div class="small muted" style="margin-top:4px">Goes to: ${esc(m.target)}</div></div>
      <div class="acts" style="align-items:flex-start">${m.status === 'new' ? `<button class="good" data-act="mailOk" data-id="${m.id}">Approve</button><button class="bad" data-act="mailNo" data-id="${m.id}">Reject</button>` : `<span class="chip ${MS[m.status][0]}">${MS[m.status][1]}</span>`}</div></div>`;
        })
        .join('') || '<div class="empty">No new supplier emails today.</div>';

    // over / low
    const over = rows.filter((r) => r.c.status === 'over').sort((a, b) => b.c.coverDays - a.c.coverDays);
    document.getElementById('overBody').innerHTML =
      over
        .map(({ p, c }) => {
          const back = d(c.coverDays - c.maxDays);
          return `<tr><td><div class="name">${esc(p.name)}</div><div class="code">${esc(p.code)}</div></td><td class="n">${wk(c.coverDays)}<div class="small muted">max ${p.maxCoverWeeks} wk</div></td><td class="n">${c.excess} cs<div class="small muted">${money(c.excess * p.cost, sup(p.supplier).cur)}</div></td><td>${fmtD(back)}</td></tr>`;
        })
        .join('') || '<tr><td colspan="4" class="empty">No overstocked products.</td></tr>';
    const low = rows.filter((r) => r.c.status === 'now').sort((a, b) => a.c.coverDays - b.c.coverDays);
    document.getElementById('lowBody').innerHTML =
      low
        .map(
          ({ p, c }) =>
            `<tr><td><div class="name">${esc(p.name)}</div><div class="code">${esc(p.code)}</div></td><td class="n">${wk(c.coverDays)}</td><td class="n">${p.leadWeeks} wk</td><td>${c.gapDays > 0 ? `<span class="late">${(c.gapDays / 7).toFixed(1)} wk short</span>` : '<span class="soonTxt">in margin</span>'}<div class="small muted">runs out ${fmtD(c.runOut)}</div></td></tr>`,
        )
        .join('') || '<tr><td colspan="4" class="empty">Nothing is about to run out.</td></tr>';

    // third party
    document.getElementById('tpBody').innerHTML = S.thirdParty
      .map((t, i) => {
        const p = prod(t.code);
        const c = calc(p);
        const urgent = c.status === 'now' || c.status === 'soon';
        return `<tr><td><div class="name">${esc(p.name)}</div><div class="code">${esc(t.code)}</div></td><td>${esc(t.store)}<div class="small muted">counted ${fmtD(new Date(t.counted))}</div></td><td class="n">${t.qty} cs</td><td class="n">${wk(c.coverDays)} ${urgent ? '<div>' + chip(c.status) + '</div>' : ''}</td>
    <td>${t.requested ? '<span class="chip c-yellow">Requested</span>' : `<button ${urgent ? 'class="primary"' : ''} data-act="requisition" data-i="${i}">Request transfer</button>`}</td></tr>`;
      })
      .join('');

    // missing
    document.getElementById('missBody').innerHTML = S.missing
      .map((m, i) => {
        const p = prod(m.code);
        const isSup = !/lost sale/i.test(m.reason);
        return `<tr><td class="num">${fmtD(new Date(m.date))}</td><td><div class="name">${esc(p.name)}</div><div class="code">${esc(m.code)}</div></td><td class="small">${esc(m.ref)}</td><td class="n">${m.qty} cs</td><td>${esc(m.reason)}</td>
    <td>${m.done ? '<span class="chip c-ok">Handled</span>' : isSup ? `<button data-act="claim" data-i="${i}">Claim email</button>` : `<button data-act="missDone" data-i="${i}">Mark handled</button>`}</td></tr>`;
      })
      .join('');

    // products
    const sf = document.getElementById('supFilter');
    sf.innerHTML =
      '<option value="">All suppliers</option>' +
      S.suppliers
        .map(
          (s) =>
            `<option value="${esc(s.code)}" ${s.code === supFilter ? 'selected' : ''}>${esc(s.name)} (${S.products.filter((p) => p.supplier === s.code).length})</option>`,
        )
        .join('');
    const supOpts = (cur) =>
      S.suppliers
        .map(
          (s) => `<option value="${esc(s.code)}" ${s.code === cur ? 'selected' : ''}>${esc(s.name)}</option>`,
        )
        .join('');
    const plist = S.products.filter((p) => (!supFilter || p.supplier === supFilter) && hit(p));
    const pshow = showN === 'all' ? plist : plist.slice(0, +showN);
    document.getElementById('showN').value = showN;
    document.getElementById('showCount').textContent = 'Showing ' + pshow.length + ' of ' + plist.length;
    document.getElementById('prodBody').innerHTML = pshow
      .map(
        (p) => `<tr>
    <td class="code">${esc(p.code)}</td><td class="name">${esc(p.name)}</td><td class="small hide-m">${esc(p.pack)}</td>
    <td><select data-edit="supplier" data-code="${esc(p.code)}" aria-label="Supplier for ${esc(p.name)}">${supOpts(p.supplier)}</select></td>
    <td class="n hide-m">${money(p.cost, sup(p.supplier).cur).replace(/\.00$/, '')}</td>
    <td class="n"><input class="lt" type="number" min="0" max="52" step="0.5" value="${p.leadWeeks}" data-edit="leadWeeks" data-code="${esc(p.code)}" aria-label="Lead time for ${esc(p.name)}"></td>
    <td class="n"><input class="lt" type="number" min="1" max="104" value="${p.maxCoverWeeks}" data-edit="maxCoverWeeks" data-code="${esc(p.code)}" aria-label="Maximum cover for ${esc(p.name)}"></td>
    <td class="n"><input class="lt" type="number" min="1" value="${p.caseQty}" data-edit="caseQty" data-code="${esc(p.code)}" aria-label="Case multiple for ${esc(p.name)}"></td></tr>`,
      )
      .join('');
    labelCells();
  }
  function labelCells() {
    document.querySelectorAll('.scroll table').forEach((t) => {
      const hs = [...t.querySelectorAll('thead th')].map((h) => h.textContent.trim());
      t.querySelectorAll('tbody tr').forEach((tr) =>
        [...tr.children].forEach((td, i) => {
          if (!td.hasAttribute('colspan')) td.dataset.label = hs[i] || '';
        }),
      );
    });
  }

  /* ---------- orders built per supplier ---------- */
  function buildGroups(rows, openByCode) {
    S.build = S.build || {};
    const want = (c) => (scope === 'now' ? c.status === 'now' : c.status === 'now' || c.status === 'soon');
    const map = new Map();
    const add = (key, p, c, extra) => {
      if (!map.has(key)) map.set(key, { code: key, lines: [] });
      map.get(key).lines.push({ p, c, extra });
    };
    rows.forEach(({ p, c }) => {
      if (openByCode.has(p.code)) return;
      const key = p.supplier || NOSUP;
      if (want(c)) add(key, p, c, false);
    });
    Object.entries(S.build).forEach(([key, b]) =>
      (b.extra || []).forEach((code) => {
        const r = rows.find((x) => x.p.code === code);
        if (!r || openByCode.has(code)) return;
        const g = map.get(key);
        if (g && g.lines.some((l) => l.p.code === code)) return;
        add(key, r.p, r.c, true);
      }),
    );
    const groups = [...map.values()].map((g) => {
      const b = S.build[g.code] || {};
      const ov = b.lines || {};
      g.lines.forEach((l) => {
        const o = ov[l.p.code] || {};
        l.on = o.on ?? true;
        l.qty = o.qty ?? (l.c.suggested || Math.max(1, Number(l.p.caseQty) || 1));
        l.total = l.qty * (l.p.cost || 0);
      });
      g.lines.sort(
        (a, b) =>
          a.extra - b.extra ||
          Math.round(a.c.orderByDays / 7) - Math.round(b.c.orderByDays / 7) ||
          a.p.code.localeCompare(b.p.code),
      );
      g.potential = g.lines.reduce((a, l) => a + l.total, 0);
      const on = g.lines.filter((l) => l.on && l.qty > 0);
      g.onCount = on.length;
      g.cases = on.reduce((a, l) => a + l.qty, 0);
      g.value = on.reduce((a, l) => a + l.total, 0);
      return g;
    });
    groups.sort((a, b) => (a.code === NOSUP) - (b.code === NOSUP) || b.potential - a.potential);
    return groups;
  }
  function renderBuild(groups) {
    const gmap = new Map(groups.map((g) => [g.code, g]));
    const others = S.suppliers.filter((x) => !gmap.has(x.code)).sort((a, b) => a.name.localeCompare(b.name));
    const lab = (g) =>
      (g.code === NOSUP ? 'No supplier set' : sup(g.code).name) +
      ' · ' +
      g.lines.length +
      ' to order · ' +
      money(g.potential, g.code === NOSUP ? 'EUR' : sup(g.code).cur);
    const sel = document.getElementById('bsup');
    sel.innerHTML =
      '<option value="">Choose a supplier (' +
      groups.filter((g) => g.code !== NOSUP).length +
      ' with items to order)</option>' +
      (groups.length
        ? '<optgroup label="Need ordering">' +
          groups.map((g) => `<option value="${esc(g.code)}">${esc(lab(g))}</option>`).join('') +
          '</optgroup>'
        : '') +
      (others.length
        ? '<optgroup label="Nothing due">' +
          others.map((x) => `<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('') +
          '</optgroup>'
        : '');
    if (bsup && !gmap.has(bsup) && !S.suppliers.some((x) => x.code === bsup)) bsup = '';
    sel.value = bsup;
    const gs = bsup
      ? [gmap.get(bsup) || { code: bsup, lines: [], onCount: 0, cases: 0, value: 0, potential: 0 }]
      : [];
    document
      .querySelectorAll('[data-scope]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.scope === scope));
    const dl = document.getElementById('allProds');
    if (dl.dataset.n !== String(S.products.length)) {
      dl.innerHTML = S.products
        .map((p) => `<option value="${esc(p.code)} | ${esc(p.name)}"></option>`)
        .join('');
      dl.dataset.n = String(S.products.length);
    }
    const supOpts = S.suppliers.map((s) => `<option value="${esc(s.code)}">${esc(s.name)}</option>`).join('');
    document.getElementById('buildList').innerHTML = gs.length
      ? gs
          .map((g) => {
            const none = g.code === NOSUP;
            const s = sup(g.code);
            const cur = none ? 'EUR' : s.cur;
            return `<div class="po-card" id="po-${esc(g.code)}">
      <div class="po-head"><div style="min-width:0"><h3>${none ? 'No supplier set' : esc(s.name)}</h3>
        <div class="po-sum">${none ? '<span>Pick a supplier on each line, or set it under Products & lead times.</span>' : `<span>${esc(s.code)}</span>${s.email ? `<span style="user-select:all">${esc(s.email)}</span>` : '<span class="late">no email in Sage</span>'}`}
        <span><b>${g.onCount}</b> of ${g.lines.length} lines</span><span><b>${g.cases}</b> cases</span><span><b>${money(g.value, cur)}</b></span></div></div>
        <div class="acts"><button data-act="allOn" data-sup="${esc(g.code)}">Select all</button><button data-act="allOff" data-sup="${esc(g.code)}">Clear</button>${none ? '' : `<button data-act="previewPO" data-sup="${esc(g.code)}">Preview</button><button class="primary" data-act="createPO" data-sup="${esc(g.code)}" ${g.onCount ? '' : 'disabled'}>Create order (${g.onCount})</button>`}</div></div>
      <div class="scroll"><table>
        <thead><tr><th>Include</th><th>Code</th><th>Description</th><th class="n">Stock</th><th class="n">Out / wk</th><th class="n">Lasts</th><th>Status</th><th class="n">Qty (cases)</th><th class="n">Unit</th><th class="n">Total</th></tr></thead>
        <tbody>${g.lines
          .map((l) => {
            const p = l.p,
              c = l.c;
            return `<tr class="${l.on ? '' : 'off'}">
          <td><input type="checkbox" data-bline="${esc(g.code)}" data-code="${esc(p.code)}" ${l.on ? 'checked' : ''} aria-label="Include ${esc(p.name)}"></td>
          <td class="code">${esc(p.code)}</td>
          <td><div class="name">${esc(p.name)}</div>${l.extra ? '<div class="small muted">added by hand</div>' : ''}${none ? `<select data-edit="supplier" data-code="${esc(p.code)}" aria-label="Supplier for ${esc(p.name)}"><option value="">Choose supplier</option>${supOpts}</select>` : ''}</td>
          <td class="n">${c.avail}${p.onOrder ? `<div class="small muted">+${p.onOrder} on order</div>` : ''}</td>
          <td class="n">${c.weekly.toFixed(0)}</td>
          <td class="n">${wk(c.coverDays)}</td>
          <td>${chip(c.status)}</td>
          <td class="n"><input class="qty" type="number" min="0" step="1" value="${l.qty}" data-bqty="${esc(g.code)}" data-code="${esc(p.code)}" aria-label="Cases of ${esc(p.name)}"></td>
          <td class="n">${(p.cost || 0).toFixed(2)}</td>
          <td class="n">${l.on ? money(l.total, cur) : '–'}</td></tr>`;
          })
          .join('')}</tbody></table></div>
      <div class="po-add"><input list="allProds" placeholder="Add a product to this order (code or name)" data-addprod="${esc(g.code)}" aria-label="Add a product to the ${esc(none ? 'unassigned' : s.name)} order">${none ? `<span class="small muted">Supplier missing from the list?</span><input id="nsName" placeholder="Supplier name" aria-label="New supplier name" style="width:170px"><input id="nsEmail" type="email" placeholder="Email" aria-label="New supplier email" style="width:190px"><select id="nsCur" aria-label="Currency"><option>EUR</option><option>USD</option><option>GBP</option></select><button data-act="addSup">Add supplier</button>` : ''}</div>
    </div>`;
          })
          .join('')
      : `<div class="empty">${groups.length ? 'Choose a supplier above to see their order list. ' + groups.filter((g) => g.code !== NOSUP).length + ' suppliers have products to order.' : 'Nothing to order right now. Products already in an order for approval are left out.'}</div>`;
  }
  function bset(sc, code, patch) {
    S.build = S.build || {};
    const b = (S.build[sc] = S.build[sc] || { lines: {}, extra: [] });
    b.lines = b.lines || {};
    b.lines[code] = Object.assign({}, b.lines[code], patch);
  }
  function currentGroup(sc) {
    const rows = S.products.map((p) => ({ p, c: calc(p) }));
    const open = new Set(
      S.requests.filter((r) => OPEN_REQ.includes(r.status)).flatMap((r) => r.lines.map((l) => l.code)),
    );
    return buildGroups(rows, open).find((g) => g.code === sc);
  }
  function poSheet(supCode, lines, po, date) {
    const s = sup(supCode);
    const total = lines.reduce((a, l) => a + l.qty * (prod(l.code).cost || 0), 0);
    const cases = lines.reduce((a, l) => a + l.qty, 0);
    document.getElementById('poDoc').innerHTML =
      `<h2>Demo Foods Ltd</h2><h3>PURCHASE ORDER${po ? '' : ' (DRAFT)'}</h3>
    <div class="meta"><span>To:</span><span>${esc(s.name)}</span><span>Date:</span><span>${new Date(date || TODAY).toLocaleDateString('en-IE')}</span><span>PO number:</span><span>${po ? esc(po) : '________'}</span></div>
    <table><thead><tr><th>#</th><th>Code</th><th>Description</th><th class="n">Qty (cases)</th><th class="n">Unit ${esc(s.cur || 'EUR')}</th><th class="n">Total ${esc(s.cur || 'EUR')}</th></tr></thead><tbody>
    ${lines
      .map((l, i) => {
        const p = prod(l.code);
        return `<tr><td>${i + 1}</td><td>${esc(p.code)}</td><td>${esc(p.name)}</td><td class="n">${l.qty}</td><td class="n">${(p.cost || 0).toFixed(2)}</td><td class="n">${(l.qty * (p.cost || 0)).toFixed(2)}</td></tr>`;
      })
      .join('')}
    <tr><td></td><td></td><td><b>Total</b></td><td class="n"><b>${cases}</b></td><td></td><td class="n"><b>${total.toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b></td></tr></tbody></table>
    <p style="font-size:12px">Prices ex VAT, based on last cost; please confirm current prices and availability.</p>`;
    document.getElementById('poSheet').hidden = false;
  }

  /* ---------- emails ---------- */
  function poEmail(r) {
    const s = sup(r.supplier);
    const lines = r.lines
      .map((l, i) => {
        const p = prod(l.code);
        return `${String(i + 1).padStart(2)}. ${p.code}  ${p.name}${p.pack && !p.name.includes(p.pack) ? ' (' + p.pack + ')' : ''}  -  ${l.qty} cases x ${p.cost.toFixed(2)} = ${(l.qty * p.cost).toFixed(2)}`;
      })
      .join('\n');
    const total = r.lines.reduce((a, l) => a + l.qty * prod(l.code).cost, 0);
    const cases = r.lines.reduce((a, l) => a + l.qty, 0);
    return {
      to: s.email,
      subject: `Purchase order${r.po ? ' ' + r.po : ''} from Demo Foods`,
      body: `Dear ${s.name} team,

Please find our purchase order${r.po ? ' ' + r.po : ''} below.

${lines}

Total: ${cases} cases, ${money(total, s.cur)}
Prices ex VAT, based on last cost; please confirm current prices and availability.
Delivery to: Demo Foods Ltd, Unit 1, Example Business Park, Ireland.

Please reply with your proforma invoice and the expected shipping date.

Kind regards,
Demo Foods Purchasing
purchasing@demo-foods.example`,
    };
  }
  function reqEmail(t) {
    const p = prod(t.code);
    const c = calc(p);
    const qty = Math.min(t.qty, Math.max(Math.ceil(c.daily * 28), p.caseQty || 1));
    return {
      to: t.email,
      subject: `Stock release request: ${p.name} (${p.code})`,
      body: `Hello,

Please release the following from our stock held at ${t.store} for delivery to our warehouse:

  ${p.code}  ${p.name} (${p.pack})  x ${qty} cases

Please confirm the collection or delivery date.

Thank you,
Demo Foods Purchasing
purchasing@demo-foods.example`,
    };
  }
  function claimEmail(m) {
    const p = prod(m.code);
    const s = sup(m.supplier);
    return {
      to: s.email,
      subject: `Claim: ${m.qty} cases ${p.name}, ${m.ref}`,
      body: `Dear ${s.name} team,

On ${fmtDY(new Date(m.date))} we found ${m.qty} cases of ${p.name} (${p.code}, ${p.pack}) missing from ${m.ref}.
Reason: ${m.reason}.

Please issue a credit note or send the missing cases with the next shipment.

Kind regards,
Demo Foods Purchasing`,
    };
  }

  function openModal(mail, ctx, title) {
    modalCtx = ctx;
    document.getElementById('mTitle').textContent = title || 'Email draft';
    document.getElementById('mTo').value = mail.to;
    document.getElementById('mSubject').value = mail.subject;
    document.getElementById('mBody').value = mail.body;
    document.getElementById('modal').hidden = false;
    document.getElementById('mBody').focus();
  }
  function closeModal() {
    document.getElementById('modal').hidden = true;
    modalCtx = null;
  }
  let tt;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(() => (t.hidden = true), 2600);
  }

  /* ---------- actions ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act],[data-filter],[data-scope]');
    if (!b) return;
    if (b.dataset.filter) {
      filter = b.dataset.filter;
      render();
      return;
    }
    if (b.dataset.scope) {
      scope = b.dataset.scope;
      render();
      return;
    }
    const a = b.dataset.act;
    if (a === 'goSup') {
      e.preventDefault();
      bsup = b.dataset.sup;
      try {
        localStorage.setItem('purchase-dashboard-bsup', bsup);
      } catch (err) {}
      render();
      document.getElementById('build').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (a === 'allOn' || a === 'allOff') {
      const g = currentGroup(b.dataset.sup);
      if (g) g.lines.forEach((l) => bset(g.code, l.p.code, { on: a === 'allOn' }));
      save();
      render();
    } else if (a === 'previewPO') {
      const g = currentGroup(b.dataset.sup);
      if (g)
        poSheet(
          g.code,
          g.lines.filter((l) => l.on && l.qty > 0).map((l) => ({ code: l.p.code, qty: l.qty })),
          null,
          TODAY,
        );
    } else if (a === 'createPO') {
      const g = currentGroup(b.dataset.sup);
      if (!g) return;
      const lines = g.lines.filter((l) => l.on && l.qty > 0).map((l) => ({ code: l.p.code, qty: l.qty }));
      if (!lines.length) {
        toast('Tick at least one line first');
        return;
      }
      const r = { id: 'R-' + S.seq.req++, date: iso(TODAY), supplier: g.code, lines, status: 'pending' };
      S.requests.push(r);
      delete S.build[g.code];
      save();
      render();
      toast(`Order ${r.id} for ${sup(g.code).name} sent for approval (${lines.length} lines)`);
    } else if (a === 'sheet') {
      const r = S.requests.find((x) => x.id === b.dataset.id);
      poSheet(r.supplier, r.lines, r.po, r.date);
    } else if (a === 'addSup') {
      const nm = document.getElementById('nsName').value.trim();
      if (!nm) {
        toast('Type the supplier name first');
        return;
      }
      const base =
        nm
          .replace(/[^A-Za-z0-9]/g, '')
          .toUpperCase()
          .slice(0, 6) || 'SUP';
      let code = base,
        i = 1;
      while (S.suppliers.some((x) => x.code === code)) code = base + i++;
      S.suppliers.push({
        code,
        name: nm,
        email: document.getElementById('nsEmail').value.trim(),
        cur: document.getElementById('nsCur').value,
        terms: 30,
        manual: true,
      });
      save();
      render();
      toast('Added supplier ' + nm);
    } else if (a === 'printPO') {
      try {
        window.print();
      } catch (err) {}
    } else if (a === 'closeSheet') {
      document.getElementById('poSheet').hidden = true;
    } else if (a === 'approve') {
      const r = S.requests.find((x) => x.id === b.dataset.id);
      r.lines = r.lines.filter((l) => l.qty > 0);
      if (!r.lines.length) {
        toast('Add a quantity first');
        return;
      }
      r.status = 'approved';
      r.po = 'PO-2026-' + String(S.seq.po++).padStart(4, '0');
      const s = sup(r.supplier);
      S.pos.push({
        no: r.po,
        supplier: r.supplier,
        amount: Math.round(r.lines.reduce((x, l) => x + l.qty * prod(l.code).cost, 0) * 100) / 100,
        cur: s.cur,
        pay: iso(d(s.terms || 30)),
        status: 'draft',
        sage: false,
      });
      save();
      render();
      openModal(poEmail(r), { type: 'req', id: r.id }, 'Purchase order email');
    } else if (a === 'reject') {
      const r = S.requests.find((x) => x.id === b.dataset.id);
      r.status = 'rejected';
      save();
      render();
      toast(r.id + ' rejected');
    } else if (a === 'openMail') {
      const r = S.requests.find((x) => x.id === b.dataset.id);
      openModal(poEmail(r), { type: 'req', id: r.id }, 'Purchase order email');
    } else if (a === 'complete') {
      const r = S.requests.find((x) => x.id === b.dataset.id);
      if (b.checked) {
        r.status = 'complete';
        const po = S.pos.find((p) => p.no === r.po);
        if (po && po.status !== 'paid') po.status = 'received';
        r.lines.forEach((l) => {
          const p = prod(l.code);
          if (p.onOrder >= l.qty) p.onOrder -= l.qty;
          p.inStock += l.qty;
        });
        toast(r.id + ' marked received, stock updated');
      } else {
        r.status = 'sent';
      }
      save();
      render();
    } else if (a === 'sage') {
      const p = S.pos.find((x) => x.no === b.dataset.po);
      p.sage = true;
      save();
      render();
      toast(p.no + ' marked as entered in Sage');
    } else if (a === 'mailOk' || a === 'mailNo') {
      const m = S.inbox.find((x) => x.id === b.dataset.id);
      m.status = a === 'mailOk' ? 'approved' : 'rejected';
      save();
      render();
      toast(a === 'mailOk' ? 'Approved and marked as queued for Sage (demo)' : 'Rejected');
    } else if (a === 'requisition') {
      const t = S.thirdParty[+b.dataset.i];
      openModal(reqEmail(t), { type: 'tp', i: +b.dataset.i }, 'Stock release request');
    } else if (a === 'claim') {
      const m = S.missing[+b.dataset.i];
      openModal(claimEmail(m), { type: 'miss', i: +b.dataset.i }, 'Supplier claim');
    } else if (a === 'missDone') {
      S.missing[+b.dataset.i].done = true;
      save();
      render();
    } else if (a === 'closeModal') closeModal();
    else if (a === 'copyMail') {
      const txt =
        'To: ' +
        document.getElementById('mTo').value +
        '\nSubject: ' +
        document.getElementById('mSubject').value +
        '\n\n' +
        document.getElementById('mBody').value;
      navigator.clipboard
        ?.writeText(txt)
        .then(() => toast('Email copied'))
        .catch(() => {
          const t = document.getElementById('mBody');
          t.focus();
          t.select();
          toast('Press Ctrl+C to copy the selected text');
        });
    } else if (a === 'markSent') {
      const c = modalCtx;
      if (c) {
        if (c.type === 'req') {
          const r = S.requests.find((x) => x.id === c.id);
          r.status = 'sent';
          const po = S.pos.find((p) => p.no === r.po);
          if (po && po.status === 'draft') po.status = 'confirmed';
          r.lines.forEach((l) => {
            prod(l.code).onOrder = (prod(l.code).onOrder || 0) + l.qty;
          });
        }
        if (c.type === 'tp') S.thirdParty[c.i].requested = true;
        if (c.type === 'miss') S.missing[c.i].done = true;
        save();
        render();
        toast('Marked as sent');
      }
      closeModal();
    } else if (a === 'reset') {
      S = sample();
      save();
      render();
      toast('Sample data restored');
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.edit) {
      const p = S.products.find((x) => x.code === t.dataset.code);
      if (!p) return;
      p[t.dataset.edit] = t.dataset.edit === 'supplier' ? t.value : Math.max(0, Number(t.value) || 0);
      if (t.dataset.edit === 'leadWeeks') p.leadSet = true;
      save();
      render();
      toast('Saved ' + p.name);
      return;
    }
    if (t.dataset.bline) {
      bset(t.dataset.bline, t.dataset.code, { on: t.checked });
      save();
      render();
      return;
    }
    if (t.dataset.bqty) {
      bset(t.dataset.bqty, t.dataset.code, { qty: Math.max(0, Math.round(Number(t.value) || 0)), on: true });
      save();
      render();
      return;
    }
    if (t.dataset.addprod) {
      const code = t.value.split(' | ')[0].trim();
      const p = S.products.find((x) => x.code === code);
      if (!p) {
        toast('Pick a product from the list');
        return;
      }
      const sc = t.dataset.addprod;
      S.build = S.build || {};
      const bb = (S.build[sc] = S.build[sc] || { lines: {}, extra: [] });
      bb.extra = bb.extra || [];
      if (!bb.extra.includes(code)) bb.extra.push(code);
      if (sc !== NOSUP && !p.supplier) p.supplier = sc;
      bset(sc, code, { on: true, qty: calc(p).suggested || Math.max(1, Number(p.caseQty) || 1) });
      save();
      render();
      toast('Added ' + p.name);
      return;
    }
    if (t.dataset.reqqty) {
      const r = S.requests.find((x) => x.id === t.dataset.reqqty);
      const l = r.lines.find((x) => x.code === t.dataset.code);
      l.qty = Math.max(0, Number(t.value) || 0);
      save();
      render();
      return;
    }
    if (t.id === 'minW') {
      S.settings.minWeekly = Math.max(0, Number(t.value) || 0);
      save();
      render();
      return;
    }
    if (t.id === 'safety' || t.id === 'target') {
      S.settings[t.id] = Math.max(0, Number(t.value) || 0);
      save();
      render();
      return;
    }
    if (t.id === 'supFilter') {
      supFilter = t.value;
      render();
      return;
    }
    if (t.id === 'bsup') {
      bsup = t.value;
      try {
        localStorage.setItem('purchase-dashboard-bsup', bsup);
      } catch (e) {}
      render();
      return;
    }
    if (t.id === 'radarN') {
      radarN = t.value;
      try {
        localStorage.setItem('purchase-dashboard-radarN', radarN);
      } catch (e) {}
      render();
      return;
    }
    if (t.id === 'showN') {
      showN = t.value;
      try {
        localStorage.setItem('purchase-dashboard-showN', showN);
      } catch (e) {}
      render();
      return;
    }
    if (t.type === 'file' && t.files[0]) {
      const f = t.files[0];
      const rd = new FileReader();
      rd.onload = () => {
        try {
          importCsv(t.id, parseCsv(String(rd.result)), f.name);
        } catch (err) {
          toast('Could not read ' + f.name + ': ' + err.message);
        }
        t.value = '';
      };
      rd.readAsText(f);
    }
  });
  let qT;
  document.addEventListener('input', (e) => {
    if (e.target.id === 'q') {
      clearTimeout(qT);
      qT = setTimeout(() => {
        query = e.target.value;
        render();
      }, 200);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!document.getElementById('modal').hidden) closeModal();
    document.getElementById('poSheet').hidden = true;
  });
  document.getElementById('poSheet').addEventListener('click', (e) => {
    if (e.target.id === 'poSheet') e.target.hidden = true;
  });
  document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') closeModal();
  });

  /* ---------- Sage CSV import ---------- */
  function parseCsv(txt) {
    const rows = [];
    let row = [],
      f = '',
      q = false;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i];
      if (q) {
        if (ch === '"') {
          if (txt[i + 1] === '"') {
            f += '"';
            i++;
          } else q = false;
        } else f += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') {
        row.push(f);
        f = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && txt[i + 1] === '\n') i++;
        row.push(f);
        f = '';
        if (row.some((x) => x.trim() !== '')) rows.push(row);
        row = [];
      } else f += ch;
    }
    row.push(f);
    if (row.some((x) => x.trim() !== '')) rows.push(row);
    if (rows.length < 2) throw new Error('no data rows');
    const head = rows[0].map((h) =>
      h
        .trim()
        .toLowerCase()
        .replace(/[_\s]+/g, ' '),
    );
    return rows.slice(1).map((r) => {
      const o = {};
      head.forEach((h, i) => (o[h] = (r[i] || '').trim()));
      return o;
    });
  }
  const pick = (o, names) => {
    for (const n of names) {
      if (o[n] !== undefined && o[n] !== '') return o[n];
    }
    return '';
  };
  const numv = (v) => Number(String(v).replace(/[^0-9.\-]/g, '')) || 0;
  function parseDate(s) {
    s = s.trim();
    let m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
    if (m) {
      const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
      return new Date(y, +m[2] - 1, +m[1]);
    }
    const dt = new Date(s);
    return isNaN(dt) ? null : dt;
  }
  function importCsv(kind, rows, fname, quiet) {
    return importCsvInner(
      kind,
      rows,
      fname,
      quiet ? () => {} : toast,
      quiet ? () => {} : render,
      quiet ? () => {} : save,
    );
  }
  function importCsvInner(kind, rows, fname, toast, render, save) {
    if (kind === 'fProducts') {
      const old = new Map(S.products.map((p) => [p.code, p]));
      const list = rows
        .map((o) => {
          const code = pick(o, ['stock code', 'product code', 'code', 'sku', 'stock ref']);
          if (!code) return null;
          const prev = old.get(code) || {};
          return {
            code,
            name: pick(o, ['description', 'name', 'product', 'product name']) || code,
            cat: pick(o, ['category', 'category name', 'product category', 'stock cat']) || prev.cat || '',
            pack: pick(o, ['unit of sale', 'pack', 'pack size']) || prev.pack || '',
            supplier:
              pick(o, ['supplier a/c', 'supplier ref', 'supplier', 'supplier account', 'supplier a c']) ||
              prev.supplier ||
              '',
            cost:
              numv(pick(o, ['cost price', 'last purchase price', 'cost', 'purchase price'])) ||
              prev.cost ||
              0,
            inStock: numv(pick(o, ['qty in stock', 'in stock', 'quantity in stock', 'qty instock'])),
            allocated: numv(pick(o, ['qty allocated', 'allocated'])),
            onOrder: numv(pick(o, ['qty on order', 'on order'])),
            caseQty: prev.caseQty || numv(pick(o, ['reorder qty', 'case qty'])) || 1,
            leadWeeks: Number.isFinite(prev.leadWeeks)
              ? prev.leadWeeks
              : numv(pick(o, ['lead time', 'lead time weeks'])) || 4,
            maxCoverWeeks: Number.isFinite(prev.maxCoverWeeks) ? prev.maxCoverWeeks : 16,
            weekly: prev.weekly || new Array(12).fill(0),
          };
        })
        .filter(Boolean);
      if (!list.length) throw new Error('no Stock Code column found');
      list.forEach((p) => {
        if (p.supplier && !S.suppliers.find((s) => s.code === p.supplier))
          S.suppliers.push({ code: p.supplier, name: p.supplier, email: '', cur: 'EUR', terms: 30 });
      });
      S.products = list;
      S.source = fname;
      save();
      render();
      toast(`Imported ${list.length} products. Now add stock activity for demand.`);
    } else if (kind === 'fMoves') {
      // anchor the 12 weeks on the newest movement in the file, so a copy taken last night doesn't leave a half-empty final week
      let maxT = 0;
      rows.forEach((o) => {
        const dt = parseDate(pick(o, ['date', 'transaction date']));
        if (dt && dt.getTime() <= TODAY.getTime() + DAY && dt.getTime() > maxT) maxT = dt.getTime();
      });
      const start = (maxT || TODAY.getTime()) + DAY - 84 * DAY;
      const agg = {};
      let used = 0;
      rows.forEach((o) => {
        const code = pick(o, ['stock code', 'product code', 'code']);
        const type = pick(o, ['type', 'tran type', 'transaction type']).toUpperCase();
        const dt = parseDate(pick(o, ['date', 'transaction date']));
        if (!code || !dt || !/^(GO|GOODS OUT|SALE)/.test(type)) return;
        const idx = Math.floor((dt.getTime() - start) / (7 * DAY));
        if (idx < 0 || idx > 11) return;
        (agg[code] = agg[code] || new Array(12).fill(0))[idx] += Math.abs(
          numv(pick(o, ['quantity', 'qty', 'qty used'])),
        );
        used++;
      });
      let n = 0;
      S.products.forEach((p) => {
        if (agg[p.code]) {
          p.weekly = agg[p.code];
          n++;
        } else p.weekly = new Array(12).fill(0);
      });
      S.source = S.source === 'sample' ? fname : S.source + ', ' + fname;
      save();
      render();
      toast(`Read ${used} goods-out lines for ${n} products (last 12 weeks)`);
    } else if (kind === 'fSuppliers') {
      let n = 0;
      rows.forEach((o) => {
        const code = pick(o, [
          'account ref',
          'account reference',
          'a/c',
          'account',
          'supplier a/c',
          'ref',
          'a c',
        ]);
        if (!code) return;
        let s = S.suppliers.find((x) => x.code === code);
        if (!s) {
          s = { code };
          S.suppliers.push(s);
        }
        s.name = pick(o, ['name', 'company name', 'supplier name']) || s.name || code;
        s.email = pick(o, ['e-mail', 'email', 'e mail']) || s.email || '';
        let cu = (pick(o, ['currency code', 'currency']) || s.cur || 'EUR').toUpperCase().slice(0, 3);
        if (!/^[A-Z]{3}$/.test(cu)) cu = 'EUR';
        s.cur = cu;
        s.terms =
          numv(pick(o, ['payment due days', 'terms', 'payment terms', 'terms (days)'])) || s.terms || 30;
        s.contact = pick(o, ['contact name']) || s.contact || '';
        s.phone = pick(o, ['telephone']) || s.phone || '';
        n++;
      });
      save();
      render();
      toast(`Updated ${n} suppliers`);
    }
  }

  render();
})();

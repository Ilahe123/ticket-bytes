/* ByTeS – demo frontend. Məlumatlar yalnız bu brauzerdə (localStorage) saxlanılır. */
'use strict';

/* ============ 1. İLKİN DEMO MƏLUMATLARI ============ */
const KEY = 'bytes-demo-v1';
const FEE = 4, PROC = 1;                          // xidmət və emal haqqı (AZN)
const ADMIN_PASS = 'demo123';                     // yalnız demo! real qorunma serverdə olmalıdır

function seed() {
  const A = (id, name, genre, cities) => ({ id, name, genre, cities, img: '',
    bio: `${name} – ${genre} istiqamətində çıxış edən ifaçı. Ətraflı bioqrafiya rəsmi mənbədən təsdiqləndikdən sonra əlavə olunacaq.`,
    projects: 'Təsdiqlənmiş məlumat hələ əlavə edilməyib.' });
  const artists = [
    A('miri', 'Miri Yusif', 'Pop', 'Bakı, Şəki, Lənkəran'),
    A('roya', 'Röya Ayxan', 'Pop', 'Bakı, Gəncə, Sumqayıt'),
    A('aygun', 'Aygün Kazımova', 'Pop', 'Bakı, Sumqayıt, Gəncə'),
    A('miro', 'Miro', 'Pop', 'Bakı, Şəki, Mingəçevir'),
    A('zamiq', 'Zamiq Hüseynov', 'Pop', 'Bakı, Gəncə'),
    A('alim', 'Xalq artisti Alim Qasımov', 'Muğam', 'Bakı, Şəki'),
    A('hiss', 'Hiss', 'Rep', 'Bakı, Sumqayıt'),
    A('epi', 'Epi', 'Rep', 'Bakı, Gəncə'),
    A('nigar', 'Nigar Camal', 'Pop', 'Bakı'),
    A('tunzale', 'Tünzalə Ağayeva', 'Pop', 'Bakı, Gəncə'),
    A('faiq', 'Faiq Ağayev', 'Pop', 'Bakı'),
    A('brilliant', 'Brilliant Dadaşova', 'Pop', 'Bakı'),
    A('mansum', 'Mənsum İbrahimov', 'Muğam', 'Bakı'),
    A('chingiz', 'Çingiz Mustafayev', 'Pop', 'Bakı')
  ];
  const V = (id, name, city) => ({ id, name, city, address: 'Demo ünvan – dəqiqləşdiriləcək' });
  const venues = [
    V('bkm', 'Bakı Konqres Mərkəzi', 'Bakı'), V('caz', 'Bakı Caz Mərkəzi', 'Bakı'),
    V('mugam', 'Beynəlxalq Muğam Mərkəzi', 'Bakı'), V('gnc', 'Gəncə Demo Konsert Zalı', 'Gəncə'),
    V('sum', 'Sumqayıt Demo Səhnəsi', 'Sumqayıt')
  ];
  const cats = (v, p, b, n = 12) => [
    { key: 'vip', name: 'VIP', row: 'A', price: v, count: n, sold: [1, 2] },
    { key: 'parter', name: 'Parter', row: 'B', price: p, count: n, sold: [4] },
    { key: 'balkon', name: 'Balkon', row: 'C', price: b, count: n, sold: [9, 10] }
  ];
  const C = (id, name, performer, artistIds, genre, date, time, venueId, c) => ({
    id, name, performer, artistIds, genre, date, time, venueId, cats: c, img: '', active: true,
    desc: 'Bu, saytı sınamaq üçün yaradılmış NÜMUNƏ tədbirdir. Real konsert deyil.' });
  const concerts = [
    C('neon', 'Neon gecə', 'Müxtəlif elektron musiqi DJ-ləri', [], 'Elektron', '2027-01-23', '20:00', 'bkm', cats(85, 55, 35)),
    C('jazz', 'Səhnədə caz', 'Demo caz heyəti', [], 'Caz', '2027-01-30', '19:30', 'caz', cats(75, 45, 30)),
    C('akustik', 'Akustik axşam', 'Miri Yusif (demo)', ['miri'], 'Akustik', '2027-02-06', '19:00', 'mugam', cats(90, 60, 40)),
    C('bahar', 'Pop baharı', 'Röya Ayxan, Aygün Kazımova (demo)', ['roya', 'aygun'], 'Pop', '2027-03-13', '19:00', 'gnc', cats(110, 70, 45)),
    C('mugamg', 'Muğam gecəsi', 'Alim Qasımov (demo)', ['alim'], 'Muğam', '2027-02-20', '19:00', 'mugam', cats(80, 50, 30)),
    C('rep', 'Sahil ritmi', 'Hiss, Epi (demo)', ['hiss', 'epi'], 'Rep', '2027-04-10', '20:00', 'sum', cats(50, 35, 25)),
    C('dolu', 'Qış melodiyası', 'Nigar Camal (demo)', ['nigar'], 'Pop', '2027-05-08', '18:00', 'caz',
      cats(70, 50, 30, 2).map(x => ({ ...x, sold: [1, 2] }))),
    C('kecmis', 'Payız konserti', 'Miri Yusif (demo)', ['miri'], 'Pop', '2026-11-07', '19:00', 'bkm', cats(60, 40, 25))
  ];
  return { artists, venues, concerts, orders: [], tickets: [], refunds: [], notes: [], messages: [],
    profile: { ad: '', soyad: '', dogum: '', email: '', phone: '' }, verified: '', cards: [], draft: null };
}

/* ============ 2. YADDAŞ VƏ KÖMƏKÇİLƏR ============ */
let db = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.concerts) return s; } catch (e) {}
  return seed();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast('Yaddaşa yazmaq mümkün olmadı'); }
}

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + '-' + Date.now().toString(36).toUpperCase() + rnd(1296).toString(36).toUpperCase();
function rnd(max) { return crypto.getRandomValues(new Uint32Array(1))[0] % max; }
// Axtarış üçün: böyük/kiçik hərf və ə,ı,ö,ü,ğ,ş,ç fərqi nəzərə alınmır
const fold = s => String(s).toLocaleLowerCase('az').replace(/[əıöüğşç]/g, c => ({ ə: 'e', ı: 'i', ö: 'o', ü: 'u', ğ: 'g', ş: 's', ç: 'c' }[c]));
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek'];
const DAYS = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə'];
const dShort = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`;
const dLong = d => `${dShort(d)} ${d.slice(0, 4)}`;
const weekday = d => DAYS[new Date(d + 'T12:00:00Z').getUTCDay()];
const startsAt = c => new Date(`${c.date}T${c.time}:00+04:00`);   // Asia/Baku
const isPast = c => startsAt(c) < new Date();
const todayBaku = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date());

const concert = id => db.concerts.find(c => c.id === id);
const artist = id => db.artists.find(a => a.id === id);
const venue = id => db.venues.find(v => v.id === id) || { name: '—', city: '—', address: '' };
const upcoming = () => db.concerts.filter(c => c.active && !isPast(c)).sort((a, b) => startsAt(a) - startsAt(b));
const prices = c => c.cats.map(k => k.price);
const minP = c => Math.min(...prices(c));
const maxP = c => Math.max(...prices(c));
function soldSet(c, cat) {
  const s = new Set(cat.sold);
  db.tickets.filter(t => t.concertId === c.id && t.cat === cat.key && t.status !== 'Qaytarıldı').forEach(t => s.add(t.seat));
  return s;
}
function freeCount(c, cat) {
  const s = soldSet(c, cat);
  let n = 0;
  for (let i = 1; i <= cat.count; i++) if (!s.has(i)) n++;
  return n;
}
const soldOut = c => c.cats.every(k => freeCount(c, k) === 0);

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (t.textContent = ''), 3500);
}
const go = h => { if (location.hash === h) render(); else location.hash = h; };

/* ============ 3. TƏKRAR İSTİFADƏ OLUNAN HİSSƏLƏR ============ */
const LOGO = '<a class="logo" href="#/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5 17 2l1 5a2 2 0 0 0 1 4l2 8-14 3-1-4a2 2 0 0 0-1-4z"/></svg>ByTeS</a>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>';
const BACK = '<button class="back" data-act="back">‹ Geri</button>';
const searchBar = q => `<form class="search" role="search" data-form="search">
  <button type="button" class="icon" data-act="menu" aria-label="Menyu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
  <input name="q" type="search" value="${esc(q)}" placeholder="Konsert axtar" aria-label="Konsert, müğənni, şəhər, məkan və ya janr">
  <button class="icon" aria-label="Axtar">${ICON_SEARCH}</button></form>`;

function art(genre) {
  let p = '';
  for (let i = 1; i <= 9; i++) {
    if (genre === 'Caz') p += `<path d="M0 ${40 + i * 12}q50 ${-50 + i * 2} 100 0t100 0"/>`;
    else if (genre === 'Akustik' || genre === 'Muğam') p += `<path d="M${100 - i * 9} 180V100a${i * 9} ${i * 9} 0 0 1 ${i * 18} 0v80"/>`;
    else p += `<ellipse cx="110" cy="90" rx="${i * 9}" ry="${i * 6}" transform="rotate(${i * 7} 110 90)"/>`;
  }
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${p}</svg>`;
}
const theme = g => ({ Caz: 'caz', Akustik: 'akustik', 'Muğam': 'akustik', Pop: 'pop', Rep: 'caz' }[g] || '');

function poster(c, count = '') {
  const v = venue(c.venueId);
  return `<a class="poster ${theme(c.genre)}" href="#/concert/${c.id}">
    <span class="art">${c.img ? `<img src="${c.img}" alt="">` : art(c.genre)}
      <span class="tag">${esc(c.genre)}</span><span class="count">${count || 'DEMO'}</span><strong>${esc(c.name)}</strong></span>
    <span class="info"><span class="date">${dShort(c.date)}</span>
      <span><b>${esc(v.name)}</b><br>${weekday(c.date)} · ${c.time} · ${esc(v.city)}</span>
      <span class="price">${soldOut(c) ? 'Tükənib' : minP(c) + ' AZN-dən'}<br>Ətraflı ›</span></span></a>`;
}
function concertCard(c) {
  return `<article>${poster(c)}<div class="card">
    <h3>${esc(c.name)}</h3><p class="muted">${esc(c.performer)}</p>
    <p class="muted">${dLong(c.date)}, ${c.time} · ${esc(venue(c.venueId).city)}</p>
    <div class="row"><span>Bilet qiyməti</span><b>${minP(c)}–${maxP(c)} AZN</b></div>
    <a class="btn" href="#/concert/${c.id}">${isPast(c) ? 'Ətraflı bax' : soldOut(c) ? 'Biletlər tükənib' : 'Biletlərə bax'}</a></div></article>`;
}
const face = (a, big) => a.img
  ? `<img class="face ${big ? 'big' : ''}" src="${a.img}" alt="${esc(a.name)}">`
  : `<span class="face ${big ? 'big' : ''}" aria-hidden="true">${esc(a.name.replace('Xalq artisti ', '').split(' ').map(w => w[0]).join(''))}</span>`;
const artistRow = a => `<a class="item" href="#/artist/${a.id}">${face(a)}<div><b>${esc(a.name)}</b><small>${esc(a.genre)} · ${esc(a.cities)}</small></div><span aria-hidden="true">›</span></a>`;
const empty = (title, text, btn = '<a class="btn" href="#/concerts">Bütün konsertlərə bax</a>') =>
  `<div class="empty">${ICON_SEARCH}<h3>${title}</h3><p class="muted">${text}</p>${btn}</div>`;
const field = (label, name, val = '', type = 'text', extra = '') =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(val)}" ${extra}></label>`;
const options = (list, sel, first) => (first ? `<option value="">${first}</option>` : '') +
  list.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
const uniq = a => [...new Set(a)].sort((x, y) => x.localeCompare(y, 'az')).map(x => [x, x]);
const narrow = html => `<div class="narrow">${html}</div>`;
const rows = list => list.map(([k, v]) => `<div class="row"><span>${k}</span><b>${esc(v)}</b></div>`).join('');

/* ============ 4. AXTARIŞ VƏ FİLTR ============ */
function find(q, f) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  return upcoming().filter(c => {
    const v = venue(c.venueId);
    const text = fold([c.name, c.performer, c.genre, v.name, v.city, ...c.artistIds.map(id => artist(id)?.name)].join(' '));
    return words.every(w => text.includes(w))
      && (!f.city || v.city === f.city) && (!f.genre || c.genre === f.genre)
      && (!f.from || c.date >= f.from) && (!f.to || c.date <= f.to)
      && (!f.min || maxP(c) >= +f.min) && (!f.max || minP(c) <= +f.max);
  });
}
function listPage(title, q, f, route) {
  const list = find(q, f);
  const up = upcoming();
  const past = db.concerts.filter(isPast).sort((a, b) => startsAt(b) - startsAt(a));
  return `<h1>${title}</h1>
  <details class="card" ${Object.values(f).some(Boolean) ? 'open' : ''}><summary><b>Filtrlər</b></summary>
    <form data-form="filter" data-route="${route}"><input type="hidden" name="q" value="${esc(q)}">
      <div class="two"><label>Şəhər<select name="city">${options(uniq(up.map(c => venue(c.venueId).city)), f.city, 'Hamısı')}</select></label>
      <label>Janr<select name="genre">${options(uniq(up.map(c => c.genre)), f.genre, 'Hamısı')}</select></label>
      ${field('Tarixdən', 'from', f.from, 'date')}${field('Tarixədək', 'to', f.to, 'date')}
      ${field('Min. qiymət', 'min', f.min, 'number', 'min="0"')}${field('Maks. qiymət', 'max', f.max, 'number', 'min="0"')}</div>
      <button class="btn dark">Tətbiq et</button><a class="btn" href="#/${route}${q ? '?q=' + encodeURIComponent(q) : ''}">Təmizlə</a></form></details>
  <p class="muted" role="status">${list.length} nəticə</p>
  ${list.length ? `<div class="grid">${list.map(concertCard).join('')}</div>`
    : empty('Axtarış üzrə nəticə tapılmadı', 'Təəssüf ki, axtarışınıza uyğun konsert tapılmadı.<br>Axtarış sözünü dəyişərək yenidən cəhd edin.')}
  ${route === 'search' ? '<a class="btn" href="#/concerts">Konsertlər bölməsi</a>'
    : past.length ? `<h2>Keçmiş konsertlər</h2><div class="grid">${past.map(concertCard).join('')}</div>` : ''}`;
}

/* ============ 5. SƏHİFƏLƏR ============ */
const views = {
  '': () => {
    const next = upcoming().slice(0, 3);
    return `<h2>Yaxın konsertlər</h2>
    <div class="slider" id="slider">${next.map((c, i) => poster(c, `0${i + 1} / 0${next.length}`)).join('')}</div>
    <div class="dots" id="dots">${next.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    <a class="btn" href="#/concerts">Bütün konsertlər</a>
    <h2>Populyar müğənnilər</h2>
    <div class="list wide">${db.artists.slice(0, 6).map(artistRow).join('')}</div>
    <a class="btn" href="#/artists">Bütün müğənnilər</a>
    <p class="demo">Demo sayt: tədbirlər, qiymətlər və biletlər nümunədir.</p>`;
  },
  concerts: (_, f) => listPage('Konsertlər', f.q || '', f, 'concerts'),
  search: (_, f) => listPage('Axtarış nəticələri', f.q || '', f, 'search'),

  concert: id => {
    const c = concert(id);
    if (!c || !c.active) return empty('Konsert tapılmadı', 'Bu tədbir aktiv deyil.');
    const v = venue(c.venueId), past = isPast(c), full = soldOut(c);
    return narrow(`${poster(c)}<h1>${esc(c.name)}</h1><p><b>${esc(c.performer)}</b></p><p>${esc(c.desc)}</p>
      <div class="card">${rows([['Tarix', `${dLong(c.date)}, ${weekday(c.date)}`], ['Saat', c.time], ['Şəhər', v.city], ['Məkan', v.name], ['Ünvan', v.address], ['Janr', c.genre]])}</div>
      <div class="card"><h3>Bilet kateqoriyaları</h3>${c.cats.map(k => {
        const n = freeCount(c, k);
        return `<div class="row"><span>${k.name} · ${n ? n + ' yer var' : 'tükənib'}</span><b>${k.price} AZN</b></div>`;
      }).join('')}</div>
      ${c.artistIds.map(a => artist(a) ? `<div class="card">${artistRow(artist(a))}</div>` : '').join('')}
      ${past ? '<button class="btn" disabled>Konsert keçirilib</button>'
        : full ? '<button class="btn" disabled>Biletlər tükənib</button>'
        : `<a class="btn dark" href="#/seats/${c.id}">Bilet al</a>`}`);
  },

  artists: () => `<h1>Müğənnilər</h1><div class="list wide">${db.artists.map(artistRow).join('')}</div>`,
  artist: id => {
    const a = artist(id);
    if (!a) return empty('Müğənni tapılmadı', 'Siyahıya qayıdın.');
    const mine = db.concerts.filter(c => c.artistIds.includes(id) && c.active).sort((x, y) => startsAt(x) - startsAt(y));
    const show = list => list.length ? list.map(c => `<div class="card"><h3>${esc(c.name)}</h3>
      ${rows([['Şəhər', venue(c.venueId).city], ['Məkan', venue(c.venueId).name], ['Tarix', dLong(c.date)], ['Bilet', `${minP(c)}–${maxP(c)} AZN`]])}
      ${isPast(c) || soldOut(c) ? `<a class="btn" href="#/concert/${c.id}">${isPast(c) ? 'Keçirilib' : 'Tükənib'}</a>` : `<a class="btn dark" href="#/seats/${c.id}">Bilet al</a>`}</div>`).join('')
      : '<p class="muted">Hələ tədbir yoxdur.</p>';
    return narrow(`${face(a, true)}<h1>${esc(a.name)}</h1><span class="tag">${esc(a.genre)}</span>
      <p>${esc(a.bio)}</p><div class="card">${rows([['Musiqi istiqaməti', a.genre], ['Şəhərlər', a.cities]])}<p class="muted"><b>Layihələr:</b> ${esc(a.projects)}</p></div>
      <h2>Yaxınlaşan konsertlər</h2>${show(mine.filter(c => !isPast(c)))}
      <h2>Son konsertlər</h2>${show(mine.filter(isPast).reverse())}
      <p class="demo">Konsertlər və şəhərlər demo məlumatdır.</p>`);
  },

  seats: id => {
    const c = concert(id);
    if (!c || !c.active || isPast(c) || soldOut(c)) return empty('Bilet satışı yoxdur', 'Başqa konsert seçin.');
    const d = db.draft && db.draft.concertId === id ? db.draft : null;
    const k = d && c.cats.find(x => x.key === d.cat);
    const chosen = k && !soldSet(c, k).has(d.seat) ? d : null;
    return narrow(`<span class="step">ADDIM 1 / 2</span><h1>Yer seçimi</h1>
    <div class="card"><div class="stage">SƏHNƏ</div>${c.cats.map(z => {
      const sold = soldSet(c, z), on = chosen?.cat === z.key;
      return `<div class="zone ${z.key} ${on ? 'on' : ''}">
        <button class="zone-head" data-act="zone" data-c="${c.id}" data-k="${z.key}" ${freeCount(c, z) ? '' : 'disabled'}>
          <span>${z.name}${on ? ` · ${z.row}-${chosen.seat}` : ''}</span><span>${z.price} AZN ${on ? '✓' : ''}</span></button>
        <div class="seats">${Array.from({ length: z.count }, (_, i) => i + 1).map(n => `<button class="seat" data-act="seat" data-c="${c.id}" data-k="${z.key}" data-n="${n}"
          aria-label="${z.name} ${z.row}-${n}${sold.has(n) ? ', satılıb' : ''}" aria-pressed="${on && chosen.seat === n}" ${sold.has(n) ? 'disabled' : ''}><i>${sold.has(n) ? '×' : n}</i></button>`).join('')}</div></div>`;
    }).join('')}
    <div class="legend"><span>□ Boş</span><span>■ Seçilmiş</span><span>× Satılıb</span></div></div>
    <div class="card lav" aria-live="polite"><p class="muted">SEÇİLMİŞ YER</p>
      <h2>${chosen ? `${k.name} · ${k.row}-${chosen.seat} / ${k.price} AZN` : 'Yer seçilməyib'}</h2>
      <p class="muted">Yekun məbləğə ${FEE + PROC} AZN xidmət və emal haqqı əlavə olunur.${chosen ? ` Cəmi: <b>${k.price + FEE + PROC} AZN</b>` : ''}</p></div>
    <button class="btn dark" data-act="topay" ${chosen ? '' : 'disabled'}>Ödənişə keç</button>`);
  },

  pay: () => {
    const x = draftInfo();
    if (!x) return empty('Aktiv sifariş yoxdur', 'Əvvəlcə konsert və yer seçin.');
    const { c, k, d } = x;
    return narrow(`<span class="step">ADDIM 2 / 2</span><h1>Ödəniş</h1>
    <div class="card night"><span class="tag">Elektron bilet / 01</span><h2>${esc(c.name)}</h2><p class="muted">${dLong(c.date)} · ${k.name} · ${k.row}-${d.seat}</p></div>
    <div class="card"><h3>Məbləğin bölgüsü</h3>${rows([['Bilet × 1', k.price + ' AZN'], ['Xidmət haqqı', FEE + ' AZN'], ['Ödənişin emal haqqı', PROC + ' AZN'], ['Elektron çatdırılma', '0 AZN']])}
      <div class="row total"><span>Yekun məbləğ</span><b>${k.price + FEE + PROC} AZN</b></div></div>
    <form data-form="pay"><div class="card lav"><h3>Ödəniş üsulu</h3><p class="muted">Bank kartı · Prototip rejimi (pul çıxılmır)</p>
      ${db.cards.length ? `<label>Kart<select name="card">${options(db.cards.map(q => [q.token, `•••• ${q.last4}`]), '', 'Başqa kart')}</select></label>` : ''}</div>
      ${field('Telefon nömrəsi', 'phone', db.profile.phone, 'tel', 'required placeholder="Məsələn: 050 123 45 67" autocomplete="tel"')}
      <button class="btn yellow">Ödənişini tamamla</button></form>`);
  },

  otp: () => {
    const o = db.otp;
    if (!o) return empty('Təsdiq gözləyən əməliyyat yoxdur', 'Yenidən başlayın.');
    return narrow(`<h1>${{ pay: 'Ödənişi təsdiqlə', card: 'Kartı təsdiqlə' }[o.purpose] || 'Telefon nömrəsini təsdiqlə'}</h1>
    <p class="muted">${esc(mask(o.phone))} nömrəsi üçün 6 rəqəmli kodu daxil edin. Kod 2 dəqiqə etibarlıdır.</p>
    <form class="card" data-form="otp"><label>6 rəqəmli SMS kodu<input class="otp" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required placeholder="––––––"></label>
      <p class="error" id="otpError" role="alert"></p>
      <button class="btn dark">${{ pay: 'Təsdiqlə və ödə', card: 'Təsdiqlə və kartı əlavə et' }[o.purpose] || 'Təsdiqlə və yadda saxla'}</button>
      <button type="button" class="btn" data-act="resend">Kodu yenidən göndər</button></form>
    <p class="demo">TEST REJİMİ: SMS göndərilmir. Sizin kodunuz: <b>${o.code}</b></p>`);
  },

  done: id => {
    const t = db.tickets.find(t => t.orderId === id);
    if (!t) return empty('Sifariş tapılmadı', 'Biletlərim bölməsinə baxın.');
    return narrow(`<h1>Sifariş tamamlandı!</h1>${ticketCard(t, true)}
      <a class="btn dark" href="#/tickets">Biletlərim</a><a class="btn" href="#/">Əsas səhifəyə qayıt</a>`);
  },

  tickets: () => {
    const all = db.tickets.slice().reverse();
    const group = (title, list) => `<h2>${title}</h2>${list.length ? `<div class="grid">${list.map(t => ticketCard(t)).join('')}</div>` : '<p class="muted">Bilet yoxdur.</p>'}`;
    return `<h1>Biletlərim</h1>${all.length
      ? group('Yaxınlaşan tədbirlər', all.filter(t => !isPast(concert(t.concertId)))) + group('Keçmiş tədbirlər', all.filter(t => isPast(concert(t.concertId))))
      : empty('Hələ biletiniz yoxdur', 'Konsert seçib ilk biletinizi alın.')}`;
  },

  refund: id => {
    const t = db.tickets.find(t => t.id === id);
    if (!t) return empty('Bilet tapılmadı', 'Biletlərim bölməsinə baxın.');
    const c = concert(t.concertId), r = db.refunds.find(r => r.ticketId === id);
    return narrow(`<span class="step">NÜMUNƏ</span><h1>Bileti qaytar</h1>
    <p class="muted">Qaytarma şərtləri tədbirə görə dəyişir. Bu demo müraciətdir.</p>
    <div class="card"><h3>${esc(c.name)}</h3>${rows([['Sifariş', t.orderId], ['Tarix', dLong(c.date)], ['Yer', seatName(t)], ['Bilet qiyməti', t.price + ' AZN']])}</div>
    ${r ? `<div class="card lav"><h3>Müraciət statusu: ${r.status}</h3><p class="muted">Səbəb: ${esc(r.reason)}</p></div>`
      : isPast(c) ? '<div class="card lav">Keçmiş tədbir üçün müraciət qəbul edilmir.</div>'
      : `<div class="card lav"><h3>Qaytarılacaq məbləğ</h3><p class="muted">Müraciət yoxlanıldıqdan sonra təsdiqlənir.</p></div>
        <form data-form="refund" data-id="${t.id}"><label>Qaytarılma səbəbi<textarea name="reason" rows="3" required minlength="5"></textarea></label><button class="btn dark">Müraciəti göndər</button></form>`}`);
  },

  notifications: (_, f) => {
    const co = f.tab === 'co';
    db.notes.forEach(n => (n.read = true)); save();
    const perm = 'Notification' in window && Notification.permission === 'default';
    return narrow(`<h1>Bildirişlər</h1><div class="two">
      <a class="btn ${co ? '' : 'dark'}" href="#/notifications">Sizin üçün</a><a class="btn ${co ? 'dark' : ''}" href="#/notifications?tab=co">Kompaniyalar</a></div>
    ${co ? empty('Aktiv kampaniya yoxdur', 'Yeni təkliflər burada görünəcək.') : `
      ${db.notes.length ? db.notes.slice().reverse().map(n => `<a class="card item" href="#/tickets"><div><b>${esc(n.title)}</b><p>${esc(n.text)}</p><small>${dLong(n.day)}</small></div></a>`).join('')
        : empty('Bildiriş yoxdur', 'Konsertə 2 gün qalmış xatırlatma burada görünəcək.', '')}
      ${perm ? '<button class="btn" data-act="allow">Brauzer bildirişlərinə icazə ver</button>' : ''}
      ${db.tickets.length ? '<button class="btn" data-act="testnote">Demo: xatırlatmanı sına</button>' : ''}`}`);
  },

  profile: () => {
    const p = db.profile;
    return narrow(`<h1>Profil Məlumatlarım</h1><form data-form="profile">
      ${field('Ad', 'ad', p.ad, 'text', 'required placeholder="Adınızı qeyd edin" autocomplete="given-name"')}
      ${field('Soyad', 'soyad', p.soyad, 'text', 'required placeholder="Soyadınızı qeyd edin" autocomplete="family-name"')}
      ${field('Doğum tarixi', 'dogum', p.dogum, 'date', `max="${todayBaku()}" autocomplete="bday"`)}
      ${field('Email', 'email', p.email, 'email', 'required placeholder="Emailinizi qeyd edin" autocomplete="email"')}
      ${field('Telefon nömrəsi', 'phone', p.phone, 'tel', 'required placeholder="Məsələn: 050 123 45 67" autocomplete="tel"')}
      ${cardFields(false)}
      <button class="btn">Yadda saxla</button><p class="muted">Məlumatlar yalnız SMS təsdiqindən sonra saxlanılacaq.</p></form>
      ${db.verified ? '<a class="btn" href="#/profile-saved">Saxlanılmış məlumatlar və kartlar</a>' : ''}
      <a class="btn" href="#/support">Dəstək və Qaydalar</a>`);
  },
  'profile-saved': () => {
    const p = db.profile;
    return narrow(`<h1>Profil Məlumatlarım</h1>
    ${db.verified ? '<div class="card green"><h3>Telefon nömrəsi təsdiqləndi</h3><p class="muted">Profil və kart məlumatları saxlanıldı.</p></div>' : ''}
    <div class="card">${rows([['Ad', p.ad || '…'], ['Soyad', p.soyad || '…'], ['Doğum tarixi', p.dogum ? dLong(p.dogum) : '…'], ['Email', p.email || '…'], ['Telefon nömrəsi', p.phone || '…']])}</div>
    <a class="btn" href="#/profile">Redaktə et</a><h2>Kartlarım</h2>
    ${db.cards.map(q => `<div class="card lav"><div class="row"><b>•••• ${q.last4}</b><span>${q.exp}</span></div><p class="muted">${esc(q.holder || '')}</p><button class="btn small" data-act="delcard" data-id="${q.token}">Sil</button></div>`).join('') || '<p class="muted">Kart yoxdur.</p>'}
    <a class="btn" href="#/card-add">+ Başqa kart əlavə et</a>`);
  },
  'card-add': () => narrow(`<h1>Başqa kart əlavə et</h1><p class="muted">Yeni kartın məlumatlarını daxil edin və yadda saxlayın.</p>
    <form data-form="card">${cardFields(true)}
    ${field('Təsdiq kodu üçün telefon nömrəsi', 'phone', db.profile.phone, 'tel', 'required placeholder="Məsələn: 050 123 45 67" autocomplete="tel"')}
    <button class="btn">Təsdiq kodu al</button><p class="muted">Kart yalnız kod təsdiqləndikdən sonra əlavə olunacaq.</p></form>`),

  support: () => narrow(`<h1>Dəstək və qaydalar</h1><p class="muted">Biletlərlə bağlı suallar, əlaqə və hüquqi məlumat.</p>
    <h2>Tez-tez verilən suallar</h2>${[
      ['Bileti haradan əldə edə bilərəm?', 'Konsert səhifəsində "Bilet al" düyməsini seçin. Alınan bilet "Biletlərim" bölməsində görünür.'],
      ['Biletimi necə yoxlaya bilərəm?', '"Biletlərim" bölməsində sifariş nömrəsi, status və QR koda baxın.'],
      ['Bileti geri qaytarmaq mümkündürmü?', 'Uyğun bilet üçün "Qaytarma müraciəti" yaradın. Şərtlər tədbirin qaydalarından və qanunvericilikdən asılıdır.'],
      ['Ödəniş zamanı problem yaranarsa nə etməliyəm?', 'Əvvəlcə "Biletlərim" bölməsini yoxlayın. Bilet yoxdursa, təkrar ödəməzdən əvvəl bizimlə əlaqə saxlayın.'],
      ['Konsertin vaxtı dəyişərsə nə baş verəcək?', 'Biletdə yeni vaxt göstərilir. Qaytarma imkanı tədbirin şərtlərinə görə müəyyən edilir.'],
      ['Biletimi başqa şəxsə ötürə bilərəmmi?', 'Hazırkı demo versiyada ötürmə funksiyası yoxdur.'],
      ['Əlavə haqları harada görürəm?', 'Ödəniş ekranında bütün haqlar yekun məbləğdən əvvəl göstərilir.']
    ].map(([q, a]) => `<details class="card"><summary><b>${q}</b></summary><p class="muted">${a}</p></details>`).join('')}
    <h2>Əlaqə</h2><a class="card lav item" href="mailto:destek@bytes.example"><div><b>Dəstək e-poçtu</b><small>destek@bytes.example · Nümunə ünvan</small></div></a>
    <form class="card" data-form="contact">${field('Adınız', 'name', db.profile.ad, 'text', 'required')}${field('Email', 'email', db.profile.email, 'email', 'required')}
      <label>Mesaj<textarea name="text" rows="4" required minlength="5"></textarea></label><button class="btn">Göndər (demo)</button></form>
    <a class="btn" href="#/legal">Qaydalar və məxfilik</a>`),
  legal: () => narrow(`<h1>Qaydalar və məxfilik</h1><p class="muted">Aşağıdakı mətnlər prototip üçün nümunədir və hüquqi sənəd deyil.</p>
    <a class="card item" href="#/terms"><div><b>İstifadə qaydaları</b></div>›</a><a class="card item" href="#/privacy"><div><b>Məxfilik siyasəti</b></div>›</a>`),
  terms: () => narrow(`<h1>İstifadə qaydaları</h1><div class="card"><p>Biletdəki tarix, məkan və yaş həddini alışdan əvvəl yoxlayın.</p><p>Qaytarma şərtləri tədbirə görə dəyişə bilər.</p><p>Hər QR kod bir bilet üçündür. Onu başqaları ilə paylaşmayın.</p></div><p class="demo">Nümunə mətndir. Yayımdan əvvəl hüquqşünasla hazırlanmalıdır.</p>`),
  privacy: () => narrow(`<h1>Məxfilik siyasəti</h1><div class="card"><p>Demo versiyada daxil etdiyiniz məlumatlar yalnız bu brauzerdə saxlanılır, serverə göndərilmir.</p><p>Kartın tam nömrəsi və CVV saxlanılmır. Real kart məlumatı daxil etməyin.</p><button class="btn" data-act="reset">Bütün demo məlumatlarımı sil</button></div><p class="demo">Nümunə mətndir. Yayımdan əvvəl hüquqşünasla hazırlanmalıdır.</p>`)
};

const seatName = t => `${t.catName} · ${t.row}-${t.seat}`;
const mask = p => { const d = p.replace(/\D/g, ''); return `${p.trim().startsWith('+') ? '+' : ''}${d.slice(0, 3)} ••• •• ${d.slice(-2)}`; };
function ticketCard(t, full) {
  const c = concert(t.concertId), v = venue(c.venueId), dead = t.status === 'Qaytarıldı';
  return `<article class="card ${full ? 'green' : ''}"><span class="tag">Nümunə bilet</span><h2>${esc(c.name)}</h2>
    ${rows([['Tarix', dLong(c.date)], ['Saat', c.time], ['Məkan', v.name], ['Şəhər', v.city], ['Yer', seatName(t)], ['Sifariş', t.orderId], ['Ödənilib', t.total + ' AZN'], ['Status', isPast(c) && !dead ? 'Başa çatıb' : t.status]])}
    ${dead ? '' : `<details ${full ? 'open' : ''} data-qr="${t.id}"><summary class="btn">Elektron bilet (QR)</summary><div class="qr"></div><p class="muted">Bilet kodu: ${t.id}</p></details>
    <button class="btn no-print" data-act="print">Çap et / PDF saxla</button>`}
    ${full ? '' : `<a class="btn no-print" href="#/refund/${t.id}">Qaytarma müraciəti</a>`}</article>`;
}
const cardFields = required => `<div class="card"><h3>Kart əlavə et</h3><p class="demo">Prototip rejimi: pul çıxılmır. Kartın tam nömrəsi saxlanılmır, CVV istənilmir.</p>
  ${field('Kart sahibinin adı', 'holder', '', 'text', `placeholder="Kartda yazıldığı kimi" autocomplete="off" ${required ? 'required' : ''}`)}
  <div class="two">${field('Kart nömrəsi', 'number', '', 'text', `inputmode="numeric" maxlength="23" placeholder="0000 0000 0000 0000" autocomplete="off" ${required ? 'required' : ''}`)}
  ${field('Son istifadə tarixi', 'exp', '', 'text', `inputmode="numeric" placeholder="AA / İİ" maxlength="9" ${required ? 'required' : ''}`)}</div></div>`;

function draftInfo() {
  const d = db.draft, c = d && concert(d.concertId), k = c && c.cats.find(x => x.key === d.cat);
  if (!k || !c.active || isPast(c) || d.seat > k.count || soldSet(c, k).has(d.seat)) return null;
  return { c, k, d };
}

/* ============ 6. ADMIN PANEL (demo) ============ */
let isAdmin = false;
const locked = () => narrow(`<h1>Admin panel</h1><form data-form="login" class="card">${field('Parol', 'pass', '', 'password', 'required')}<button class="btn dark">Daxil ol</button></form><p class="demo">Demo parol: ${ADMIN_PASS}. Real saytda giriş serverdə yoxlanmalıdır.</p>`);
const STATUSES = ['Gözləmədə', 'Baxılır', 'Təsdiqləndi', 'Rədd edildi'];

views.admin = () => !isAdmin ? locked() : `<h1>Admin panel</h1>
  <h2>Konsertlər</h2><a class="btn dark" href="#/admin-concert/new">+ Yeni konsert</a>
  <div class="list wide">${db.concerts.map(c => `<a class="card item" href="#/admin-concert/${c.id}"><div><b>${esc(c.name)}</b><small>${dLong(c.date)} · ${c.active ? 'Aktiv' : 'Qeyri-aktiv'}</small></div>✎</a>`).join('')}</div>
  <h2>Müğənnilər</h2><a class="btn dark" href="#/admin-artist/new">+ Yeni müğənni</a>
  <div class="list wide">${db.artists.map(a => `<a class="card item" href="#/admin-artist/${a.id}">${face(a)}<div><b>${esc(a.name)}</b><small>${esc(a.genre)}</small></div>✎</a>`).join('')}</div>
  <h2>Sifarişlər və ödənişlər</h2>${db.orders.map(o => { const t = db.tickets.find(t => t.orderId === o.id); return `<div class="card">${rows([['Sifariş', o.id], ['Konsert', concert(t.concertId).name], ['Ödəniş', o.payment], ['Bilet', t.status], ['Məbləğ', o.total + ' AZN']])}</div>`; }).join('') || '<p class="muted">Sifariş yoxdur.</p>'}
  <h2>Qaytarılma müraciətləri</h2>${db.refunds.map(r => `<div class="card">${rows([['Bilet', r.ticketId], ['Səbəb', r.reason]])}<label>Status<select data-refund="${r.id}" ${r.status === 'Təsdiqləndi' ? 'disabled' : ''}>${options(STATUSES.map(s => [s, s]), r.status)}</select></label></div>`).join('') || '<p class="muted">Müraciət yoxdur.</p>'}
  <h2>İstifadəçi</h2><div class="card">${rows([['Ad', `${db.profile.ad} ${db.profile.soyad}`.trim() || '—'], ['Telefon', db.profile.phone ? mask(db.profile.phone) : '—'], ['Status', db.verified ? 'Təsdiqlənib' : 'Təsdiqlənməyib']])}</div>
  <h2>Mesajlar</h2>${db.messages.map(m => `<div class="card"><b>${esc(m.name)}</b> <span class="muted">${esc(m.email)}</span><p>${esc(m.text)}</p></div>`).join('') || '<p class="muted">Mesaj yoxdur.</p>'}`;

views['admin-concert'] = id => {
  if (!isAdmin) return locked();
  const c = concert(id) || { name: '', performer: '', artistIds: [], genre: '', date: '', time: '19:00', venueId: db.venues[0].id, desc: '', active: true,
    cats: [{ name: 'VIP', price: 85, count: 12 }, { name: 'Parter', price: 55, count: 12 }, { name: 'Balkon', price: 35, count: 12 }] };
  return narrow(`<h1>${id === 'new' ? 'Yeni konsert' : 'Konserti redaktə et'}</h1><form data-form="aconcert" data-id="${id}">
    ${field('Konsertin adı', 'name', c.name, 'text', 'required')}${field('İfaçı(lar)', 'performer', c.performer, 'text', 'required')}
    <label>Müğənnilər (bir neçəsini seçmək olar)<select name="artistIds" multiple size="6">${db.artists.map(a => `<option value="${a.id}" ${c.artistIds.includes(a.id) ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
    ${field('Janr', 'genre', c.genre, 'text', 'required')}
    <label>Şəhər və məkan<select name="venueId">${options(db.venues.map(v => [v.id, `${v.city} – ${v.name}`]), c.venueId)}</select></label>
    <div class="two">${field('Tarix', 'date', c.date, 'date', 'required')}${field('Saat', 'time', c.time, 'time', 'required')}</div>
    ${c.cats.map((k, i) => `<div class="two">${field(k.name + ' qiyməti', 'price' + i, k.price, 'number', 'min="1" required')}${field(k.name + ' yer sayı', 'count' + i, k.count, 'number', 'min="1" max="120" required')}</div>`).join('')}
    <label>Təsvir<textarea name="desc" rows="3">${esc(c.desc)}</textarea></label>
    <label>Banner şəkli<input type="file" name="img" accept="image/*"></label>
    <label>Status<select name="active">${options([['1', 'Aktiv'], ['0', 'Qeyri-aktiv']], c.active ? '1' : '0')}</select></label>
    <button class="btn dark">Yadda saxla</button></form>
    ${id !== 'new' ? `<button class="btn" data-act="delconcert" data-id="${id}">Konserti sil</button>` : ''}
    <h2>Yeni məkan</h2><form data-form="venue" class="card">${field('Məkanın adı', 'name', '', 'text', 'required')}${field('Şəhər', 'city', '', 'text', 'required')}${field('Ünvan', 'address', '', 'text', 'required')}<button class="btn">Məkan əlavə et</button></form>`);
};
views['admin-artist'] = id => {
  if (!isAdmin) return locked();
  const a = artist(id) || { name: '', genre: '', cities: '', bio: '', projects: '' };
  return narrow(`<h1>${id === 'new' ? 'Yeni müğənni' : 'Müğənnini redaktə et'}</h1><form data-form="aartist" data-id="${id}">
    ${field('Ad və soyad', 'name', a.name, 'text', 'required')}${field('Janr', 'genre', a.genre, 'text', 'required')}${field('Şəhərlər', 'cities', a.cities, 'text', 'required')}
    <label>Bioqrafiya<textarea name="bio" rows="4">${esc(a.bio)}</textarea></label>
    <label>Musiqi layihələri<textarea name="projects" rows="2">${esc(a.projects)}</textarea></label>
    <label>Portret (istifadə hüququnuz olan şəkil)<input type="file" name="img" accept="image/*"></label>
    <button class="btn dark">Yadda saxla</button></form>
    ${id !== 'new' ? `<button class="btn" data-act="delartist" data-id="${id}">Müğənnini sil</button>` : ''}`);
};

// Yüklənən şəkli kiçildir ki, brauzer yaddaşı dolmasın
function readImage(file) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 700 / img.width), cv = document.createElement('canvas');
      cv.width = img.width * s; cv.height = img.height * s;
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(img.src);
      ok(cv.toDataURL('image/jpeg', .8));
    };
    img.onerror = fail;
    img.src = URL.createObjectURL(file);
  });
}

/* ============ 7. MARŞRUTLAŞDIRMA ============ */
let lastHash = null, depth = 0;
function render() {
  checkReminders();
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [name, id] = path.split('/');
  const params = Object.fromEntries(new URLSearchParams(query));
  const view = views[name] || (() => empty('Səhifə tapılmadı', 'Ünvanı yoxlayın.'));

  $('#header').innerHTML = name === ''
    ? `${LOGO}${searchBar('')}<a class="avatar-btn" href="#/profile" aria-label="Profil"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/></svg></a>`
    : name === 'search' ? `${searchBar(params.q || '')}${BACK}` : `${LOGO}${BACK}`;
  $('#app').innerHTML = view(id, params);

  const nav = name === 'notifications' ? 'notifications' : ['tickets', 'refund'].includes(name) ? 'tickets' : name === '' ? 'home' : '';
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const unread = db.notes.filter(n => !n.read).length;
  $('#badge').hidden = !unread;
  $('#badge').textContent = unread;

  document.querySelectorAll('[data-qr]').forEach(el => {
    const box = el.querySelector('.qr');
    if (window.QRCode) new QRCode(box, { text: `BYTES-DEMO|${el.dataset.qr}`, width: 160, height: 160 });
    else box.textContent = 'QR kitabxanası yüklənmədi (internet lazımdır).';
  });
  const slider = $('#slider');
  if (slider) slider.addEventListener('scroll', () => {
    const i = Math.round(slider.scrollLeft / (slider.firstElementChild.offsetWidth + 12));
    [...$('#dots').children].forEach((d, n) => d.classList.toggle('on', n === i));
  }, { passive: true });

  if (location.hash !== lastHash) { window.scrollTo(0, 0); if (lastHash !== null) $('#app').focus({ preventScroll: true }); lastHash = location.hash; }
}

/* ============ 8. HADİSƏLƏR ============ */
function selectSeat(cid, key, n) {
  const d = db.draft;
  db.draft = d && d.concertId === cid && d.cat === key && d.seat === n ? null : { concertId: cid, cat: key, seat: n };
  save(); render();
  document.querySelector(`.seat[data-k="${key}"][data-n="${n}"]`)?.focus({ preventScroll: true });
}
const acts = {
  back: () => depth > 0 ? history.back() : go('#/'),
  menu: () => $('#menu').showModal(),
  seat: el => selectSeat(el.dataset.c, el.dataset.k, +el.dataset.n),
  zone: el => {
    const c = concert(el.dataset.c), k = c.cats.find(x => x.key === el.dataset.k), sold = soldSet(c, k);
    const pref = { vip: 3, parter: 7, balkon: 12 }[k.key];
    const n = pref <= k.count && !sold.has(pref) ? pref : Array.from({ length: k.count }, (_, i) => i + 1).find(i => !sold.has(i));
    db.draft = null; selectSeat(c.id, k.key, n);
  },
  topay: () => go('#/pay'),
  resend: () => {
    const o = db.otp, wait = Math.ceil((o.sent + 30000 - Date.now()) / 1000);
    if (o.resends >= 3) return toast('Təkrar göndərmə limiti bitdi');
    if (wait > 0) return toast(`${wait} saniyə gözləyin`);
    startOtp(o.purpose, o.phone, o.data, o.resends + 1); toast('Yeni test kodu yaradıldı');
  },
  print: el => { el.closest('article').querySelector('details').open = true; window.print(); },
  delcard: el => { db.cards = db.cards.filter(c => c.token !== el.dataset.id); save(); render(); },
  allow: () => Notification.requestPermission().then(render),
  testnote: () => {
    const t = db.tickets.filter(t => t.status !== 'Qaytarıldı' && !isPast(concert(t.concertId))).pop();
    if (!t) return toast('Aktiv bilet yoxdur');
    addReminder(concert(t.concertId), 'test-' + Date.now(), 'TEST: '); render();
  },
  reset: () => { if (confirm('Bütün demo məlumatları silinsin?')) { try { localStorage.removeItem(KEY); } catch (e) {} db = seed(); go('#/'); } },
  delconcert: el => {
    if (db.tickets.some(t => t.concertId === el.dataset.id)) return toast('Bileti satılan konsert silinmir. Qeyri-aktiv edin.');
    if (!confirm('Konsert silinsin?')) return;
    db.concerts = db.concerts.filter(c => c.id !== el.dataset.id); save(); go('#/admin');
  },
  delartist: el => {
    if (db.concerts.some(c => c.artistIds.includes(el.dataset.id))) return toast('Əvvəlcə müğənnini konsertlərdən çıxarın');
    if (!confirm('Müğənni silinsin?')) return;
    db.artists = db.artists.filter(a => a.id !== el.dataset.id); save(); go('#/admin');
  }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) acts[el.dataset.act]?.(el);
  if (e.target.closest('#menu a')) $('#menu').close();
});

function startOtp(purpose, phone, data, resends = 0) {
  db.otp = { purpose, phone, data, resends, tries: 0, sent: Date.now(), code: String(rnd(900000) + 100000) };
  save(); go('#/otp');
}
// Nömrə istənilən formada yazıla bilər (050..., 50..., +994...) və yazıldığı kimi saxlanılır
function validPhone(p) {
  const text = String(p || '').trim(), digits = text.replace(/\D/g, '');
  const ok = /^\+?[\d\s().-]+$/.test(text) && digits.length >= 7 && digits.length <= 15;
  if (!ok) toast('Telefon nömrəsini düzgün yazın');
  return ok;
}
// İstənilən kart nömrəsi qəbul edilir; tam nömrə və CVV heç yerdə saxlanılmır
function makeCard(d) {
  const holder = d.holder.trim(), num = d.number.replace(/[\s-]/g, '');
  const m = d.exp.replace(/\s/g, '').match(/^(0?[1-9]|1[0-2])[\/.-]?(\d\d|20\d\d)$/);
  if (!holder) return toast('Kart sahibinin adını yazın'), null;
  if (!/^\d{13,19}$/.test(num)) return toast('Kart nömrəsi 13–19 rəqəm olmalıdır'), null;
  if (!m) return toast('Son istifadə tarixini AA / İİ formatında yazın'), null;
  const month = m[1].padStart(2, '0'), year = m[2].slice(-2);
  if (`20${year}-${month}` < todayBaku().slice(0, 7)) return toast('Kartın istifadə müddəti bitib'), null;
  return { token: uid('tok_demo'), holder, last4: num.slice(-4), exp: `${month} / ${year}` };
}

function completePayment(o) {
  const other = load();                         // başqa vərəqdə satılıbsa yenidən yoxla
  db.tickets = other.tickets.length > db.tickets.length ? other.tickets : db.tickets;
  db.orders = other.orders.length > db.orders.length ? other.orders : db.orders;
  db.draft = o.data;
  const x = draftInfo();
  if (!x) { db.otp = null; db.draft = null; save(); toast('Bu yer artıq əlçatan deyil'); return go('#/concerts'); }
  const { c, k, d } = x, orderId = uid('BT'), total = k.price + FEE + PROC;
  db.orders.push({ id: orderId, total, phone: o.phone, payment: 'Təsdiqləndi (test)', created: new Date().toISOString() });
  db.tickets.push({ id: uid('TK'), orderId, concertId: c.id, cat: k.key, catName: k.name, row: k.row, seat: d.seat, price: k.price, total, status: 'Aktiv' });
  db.otp = null; db.draft = null; save();
  location.replace('#/done/' + orderId);
}

const forms = {
  search: d => go('#/search?q=' + encodeURIComponent(d.q.trim())),
  filter: (d, f) => {
    const p = new URLSearchParams(Object.entries(d).filter(([, v]) => v));
    go(`#/${f.dataset.route}?${p}`);
  },
  pay: d => {
    if (!draftInfo()) return render();
    if (validPhone(d.phone)) startOtp('pay', d.phone, db.draft);
  },
  otp: d => {
    const o = db.otp, err = $('#otpError');
    if (Date.now() - o.sent > 120000) return (err.textContent = 'Kodun vaxtı bitib. Yeni kod istəyin.');
    if (o.tries >= 5) return (err.textContent = 'Cəhd limiti bitdi. Yeni kod istəyin.');
    if (d.code !== o.code) { o.tries++; save(); return (err.textContent = `Kod yanlışdır. Qalan cəhd: ${5 - o.tries}`); }
    if (o.purpose === 'pay') return completePayment(o);
    if (o.data.profile) db.profile = o.data.profile;
    if (o.data.card) db.cards.push(o.data.card);
    if (o.purpose === 'card') db.profile.phone = o.phone;
    db.verified = db.profile.phone || o.phone; db.otp = null; save();
    location.replace('#/profile-saved');
  },
  profile: d => {
    if (!validPhone(d.phone)) return;
    let card = null;
    if (d.number || d.holder || d.exp) { card = makeCard(d); if (!card) return; }
    const { ad, soyad, dogum, email, phone } = d;
    startOtp('profile', phone, { profile: { ad, soyad, dogum, email, phone }, card });
  },
  card: d => {
    const card = makeCard(d);
    if (card && validPhone(d.phone)) startOtp('card', d.phone, { card });
  },
  refund: (d, f) => {
    if (db.refunds.some(r => r.ticketId === f.dataset.id)) return;
    db.refunds.push({ id: uid('RF'), ticketId: f.dataset.id, reason: d.reason, status: 'Gözləmədə' });
    save(); toast('Müraciət qeydə alındı'); render();
  },
  contact: (d, f) => { db.messages.push(d); save(); f.reset(); toast('Demo: mesaj bu brauzerdə saxlanıldı, göndərilmədi'); },
  login: d => { if (d.pass !== ADMIN_PASS) return toast('Parol yanlışdır'); isAdmin = true; render(); },
  venue: (d, f) => { db.venues.push({ id: uid('v'), ...d }); save(); toast('Məkan əlavə edildi'); f.reset(); render(); },
  aconcert: async (d, f) => {
    if (!isAdmin) return;
    const old = concert(f.dataset.id);
    const base = old || { id: uid('c'), img: '', cats: [['vip', 'VIP', 'A'], ['parter', 'Parter', 'B'], ['balkon', 'Balkon', 'C']].map(([key, name, row]) => ({ key, name, row, sold: [] })) };
    const file = f.elements.img.files[0];
    const c = { ...base, name: d.name, performer: d.performer, genre: d.genre, venueId: d.venueId, date: d.date, time: d.time, desc: d.desc, active: d.active === '1',
      artistIds: [...f.elements.artistIds.selectedOptions].map(o => o.value),
      cats: base.cats.map((k, i) => ({ ...k, price: +d['price' + i], count: +d['count' + i] })),
      img: file ? await readImage(file) : base.img };
    if (old) db.concerts[db.concerts.indexOf(old)] = c; else db.concerts.push(c);
    save(); toast('Yadda saxlanıldı'); go('#/admin');
  },
  aartist: async (d, f) => {
    if (!isAdmin) return;
    const old = artist(f.dataset.id), file = f.elements.img.files[0];
    const a = { id: old ? old.id : uid('a'), name: d.name, genre: d.genre, cities: d.cities, bio: d.bio, projects: d.projects, img: file ? await readImage(file) : old?.img || '' };
    if (old) db.artists[db.artists.indexOf(old)] = a; else db.artists.push(a);
    save(); toast('Yadda saxlanıldı'); go('#/admin');
  }
};
document.addEventListener('submit', e => {
  const f = e.target, type = f.dataset.form;
  if (!type) return;                            // menyunun öz forması
  e.preventDefault();
  forms[type](Object.fromEntries(new FormData(f)), f);
});
// Kart nömrəsi 4-4-4-4, tarix AA / İİ kimi avtomatik yazılır
document.addEventListener('input', e => {
  const el = e.target;
  if (el.name === 'number' && el.inputMode === 'numeric')
    el.value = el.value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
  if (el.name === 'exp' && !e.inputType?.startsWith('delete')) {
    const n = el.value.replace(/\D/g, '').slice(0, 6);
    el.value = n.length > 2 ? `${n.slice(0, 2)} / ${n.slice(2)}` : n;
  }
});
document.addEventListener('change', e => {
  const id = e.target.dataset.refund;
  if (!id || !isAdmin) return;
  const r = db.refunds.find(r => r.id === id);
  r.status = e.target.value;
  if (r.status === 'Təsdiqləndi') db.tickets.find(t => t.id === r.ticketId).status = 'Qaytarıldı';
  save(); render(); toast('Status yeniləndi');
});

/* ============ 9. BİLDİRİŞLƏR (2 gün qalmış) ============ */
function addReminder(c, key, prefix = '') {
  if (db.notes.some(n => n.key === key)) return;
  const text = `${prefix}Xatırlatma! Almış olduğunuz ${c.name} konsertinə 2 gün qalıb. Tədbir ${dShort(c.date)} saat ${c.time}-da, ${venue(c.venueId).name} məkanında keçiriləcək. Biletinizi yoxlamağı unutmayın!`;
  // Konsertə 2 gündən az qalıbsa mətni dəqiqləşdir
  const days = Math.round((Date.parse(c.date) - Date.parse(todayBaku())) / 864e5);
  const fixed = !prefix && days < 2 ? text.replace('2 gün qalıb', days === 1 ? '1 gün qalıb' : 'az qalıb, tədbir bu gündür') : text;
  db.notes.push({ key, title: c.name, text: fixed, day: todayBaku(), read: false });
  save();
  try { if (window.Notification && Notification.permission === 'granted') new Notification('ByTeS', { body: fixed }); } catch (e) {}
}
function checkReminders() {
  db.tickets.filter(t => t.status !== 'Qaytarıldı').forEach(t => {
    const c = concert(t.concertId);
    const days = Math.round((Date.parse(c.date) - Date.parse(todayBaku())) / 864e5);
    if (!isPast(c) && days >= 0 && days <= 2) addReminder(c, `${c.id}|${c.date}`);
  });
}

/* ============ 10. BAŞLANĞIC ============ */
window.addEventListener('hashchange', () => {
  depth = history.state?.d ?? depth + 1;
  history.replaceState({ d: depth }, '');
  render();
});
window.addEventListener('storage', e => { if (e.key === KEY) { db = load(); render(); } });
setInterval(checkReminders, 60000);
depth = history.state?.d ?? 0;
history.replaceState({ d: depth }, '');
render();

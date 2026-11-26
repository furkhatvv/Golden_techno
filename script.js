// ====== SOZLAMALAR ======
// Buyurtma Netlify funksiyasiga yuboriladi, u esa Telegram botingizga jo'natadi.
const ORDER_URL = '/.netlify/functions/order';
const TG = 'https://t.me/golden_electronics_uz';

const REGIONS = ['Toshkent shahri', 'Toshkent viloyati', 'Andijon', 'Buxoro', "Farg'ona", 'Jizzax',
  'Xorazm', 'Namangan', 'Navoiy', 'Qashqadaryo', "Qoraqalpog'iston Respublikasi", 'Samarqand',
  'Sirdaryo', 'Surxondaryo']; 

// Mahsulotlarni shu yerda tahrirlang. Nomlar, narxlar va rasmlar namuna uchun.
const PRODUCTS = [
{br:'Artel', c:'Televizorlar', t:'LED', n:'Телевизор ARTEL A43NFCH001 Чёрный', s:'FHD · Smart TV', p:3490000, i:'📺', img:'image/arteltelvizor43.png'},
  {br:'Artel', c:'Televizorlar', t:'Smart TV', n:'Телевизор Artel A32NHCH001 Чёрный', s:'UHD · Android TV', p:5290000, i:'📺', img:'Image/arteltelvizor.png', b:'Yangi'},
  {br:'Artel', c:'Muzlatgichlar', n:'Холодильник Artel ART HD-276 FND ECO Белый', s:'360 L · No Frost', p:6990000, i:'🧊', img:'image/artelxol1.png', b:'Mashhur'},
  {br:'Artel', c:'Konditsionerlar', n:'Кондиционер Artel Iceberg 12BE Inverter в Ташкенте', s:'Inverter · Isitish va sovutish', p:4590000, i:'🌬️', img:'image/artelkon.1.png'},
  {br:'Artel', c:'Gaz plitalari', n:'Газовая плита Artel Apetito 01-G ГП CHU Classic чер мат', s:'4 gorelka · Duxovka', p:2490000, i:'🔥', img:'image/artelgaz1.png'},
  {br:'Samsung', c:'Televizorlar', t:'OLED', n:'Телевизор Samsung', s:'4K · Dolby', p:12990000, i:'📺', b:'Mashhur',  img:'image/samsungtelv.1.png'},
  {br:'Samsung', c:'Televizorlar', t:'LED', n:'Samsung 55 dyuym', s:'4K · Smart TV', p:4490000, i:'📺', img:'image/samsungtelv.2.png'},
  {br:'Samsung', c:'Muzlatgichlar', n:'Samsung Side-by-Side', s:'600 L · Inverter · Wi-Fi', p:14990000, i:'🧊',img:'image/samsungxol.1.png'},
  {br:'Samsung', c:'Konditsionerlar', n:'Samsung 9 000 BTU', s:'Inverter · Sokin ishlash', p:3990000, i:'🌬️', img:'image/samsungkon.1.png'},
  {br:'LG', c:"Mikroto'lqinli pechlar", n:'', s:'Grill · 6 ta avtomatik dastur', p:1390000, i:'🍲', img:'image/lgmkr.1.png'},
  {br:'LG', c:'Kir yuvish mashinalari', n:'LG 9 kg inverter', s:'Inverter · 1200 ayl.', p:4490000, i:'🫧', b:'Yangi', img:'image/lgkrm.1.png'},
  {br:'LG', c:'Muzlatgichlar', n:'LG Inverter 2 eshik', s:'420 L · Inverter', p:8990000, i:'🧊', img:'image/lgxol.1.png'},
  {br:'shivaki', c:'Gaz plitalari', n:'gaz', s:'', p:3290000, i:'🔥', img:'image/idea.gaz.png'},
  {br:'ideal', c:'Changyutgichlar', n:'Dyson V11', s:'Simsiz · 60 daqiqa ishlash', p:4290000, i:'🧹', img:'image/ideal.chang.png'}
];

// ====== YORDAMCHILAR ======
const $ = s => document.querySelector(s);
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byName = n => PRODUCTS.find(p => p.n === n);
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const total = () => Object.entries(cart).reduce((s, [n, q]) => s + byName(n).p * q, 0);
const save = () => localStorage.setItem('golden_cart', JSON.stringify(cart));
let cart = JSON.parse(localStorage.getItem('golden_cart') || '{}');

const saved = JSON.parse(localStorage.getItem('golden_customer') || '{}');
const S = {
  step: 0, name: saved.name || '', phone: saved.phone || '', region: saved.region || REGIONS[0],
  addr: saved.addr || '', when: 'Bugun', date: '', slot: '10:00–13:00', pay: 'Naqd', note: '',
  lat: null, lng: null, err: ''
};

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2400);
}

function updateBar() {
  const c = count();
  $('#bar').hidden = c === 0;
  $('#bc').textContent = `${c} ta · ${fmt(total())} so'm`;
  $('#cartCount').textContent = c;
}

function saveCustomer() {
  localStorage.setItem('golden_customer', JSON.stringify({ name: S.name, phone: S.phone, region: S.region, addr: S.addr }));
}

// ====== KATALOG ======
let curBrand = 'Barchasi';
let curCat = 'Barchasi';
let curType = 'Barchasi';
const uniq = arr => [...new Set(arr)];
const inBrand = () => PRODUCTS.filter(p => curBrand === 'Barchasi' || p.br === curBrand);
const inCat = () => inBrand().filter(p => curCat === 'Barchasi' || p.c === curCat);

function chipRow(sel, items, active, key) {
  $(sel).innerHTML = items.map(v =>
    `<button class="chip${v === active ? ' on' : ''}" data-${key}="${esc(v)}">${esc(v)}</button>`).join('');
}

function renderFilters() {
  chipRow('#brands', ['Barchasi', ...uniq(PRODUCTS.map(p => p.br))], curBrand, 'brand');
  chipRow('#filters', ['Barchasi', ...uniq(inBrand().map(p => p.c))], curCat, 'c');
  const types = uniq(inCat().map(p => p.t).filter(Boolean));
  $('#types').hidden = types.length === 0;
  if (!types.length) curType = 'Barchasi';
  chipRow('#types', ['Barchasi', ...types], curType, 't');
}

function renderGrid() {
  const list = inCat().filter(p => curType === 'Barchasi' || p.t === curType);
  $('#grid').innerHTML = list.map(p => `
    <article class="card reveal">
      ${p.b ? `<span class="tag">${p.b}</span>` : ''}
      <div class="thumb">${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.n)}" loading="lazy">` : p.i}</div>
      <div class="cat">${esc(p.br)} · ${esc(p.c)}${p.t ? ' · ' + esc(p.t) : ''}</div>
      <h3>${p.n}</h3>
      <p class="spec">${p.s}</p>
      <div class="price">${fmt(p.p)} <small>so'm</small></div>
      <button class="btn btn-gold" data-add="${esc(p.n)}" type="button">🛒 Savatga qo'shish</button>
    </article>`).join('') || `<p class="empty">Bu tanlovda mahsulot yo'q</p>`;
  observe();
}

function addToCart(n) {
  cart[n] = (cart[n] || 0) + 1;
  save();
  updateBar();
  toast(`${n} savatga qo'shildi`);
}

function refresh() {
  renderFilters();
  renderGrid();
}

$('#brands').addEventListener('click', e => {
  const b = e.target.closest('[data-brand]');
  if (!b) return;
  curBrand = b.dataset.brand;
  curCat = 'Barchasi';
  curType = 'Barchasi';
  refresh();
});

$('#filters').addEventListener('click', e => {
  const b = e.target.closest('[data-c]');
  if (!b) return;
  curCat = b.dataset.c;
  curType = 'Barchasi';
  refresh();
});

$('#types').addEventListener('click', e => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  curType = b.dataset.t;
  refresh();
});

// ====== RASMIYLASHTIRISH (oyna) ======
function chip(group, value, current) {
  return `<button class="chip${value === current ? ' on' : ''}" type="button" data-a="set" data-k="${group}" data-v="${esc(value)}">${value}</button>`;
}

function summary() {
  const items = Object.keys(cart).map(n => `• ${esc(byName(n).n)} × ${cart[n]}`).join('<br>');
  const when = S.when === 'Boshqa kun' ? S.date : S.when;
  return `${items}<br><br>📍 ${esc(S.region)}, ${esc(S.addr)}<br>🚚 ${esc(when)}, ${esc(S.slot)}<br>📞 ${esc(S.phone)}`;
}

function render() {
  const s = S.step;
  const pg = [12, 40, 75, 100][s];
  let h = `<div class="top"><b>BUYURTMA</b><button class="x" type="button" data-a="close" aria-label="Yopish">✕</button></div>
    <div class="prog"><i style="width:${pg}%"></i></div>`;

  if (s === 0) {
    h += `<h2>Savatingiz 🛒</h2>` + (count() ? Object.keys(cart).map(n => {
      const p = byName(n);
      return `<div class="ri"><span class="ci">${p.i}</span>
        <div class="rn">${esc(p.n)}<small>${fmt(p.p * cart[n])} so'm</small></div>
        <div class="q"><button type="button" data-a="dec" data-n="${esc(n)}">−</button><span>${cart[n]}</span><button type="button" data-a="inc" data-n="${esc(n)}">+</button></div></div>`;
    }).join('') : `<p class="err">Savat bo'sh</p>`) + `
      <div class="tot"><span>Jami</span><b>${fmt(total())} so'm</b></div>
      <button class="sbtn" type="button" data-a="next">Davom etish →</button>`;
  } else if (s === 1) {
    h += `<h2>Yetkazib berish 🚚</h2>
      <button class="sbtn alt" type="button" data-a="locate">📍 Lokatsiyamni aniqlash</button>
      ${S.lat ? '<p class="geo">📌 Lokatsiya aniqlangan</p>' : ''}
      <label>Ismingiz<input name="name" value="${esc(S.name)}" placeholder="Masalan, Ali Valiyev" autocomplete="name"></label>
      <label>Telefon raqam<input name="phone" type="tel" inputmode="tel" value="${esc(S.phone)}" placeholder="+998 90 123 45 67" autocomplete="tel"></label>
      <label>Viloyat<select name="region">${REGIONS.map(r => `<option${r === S.region ? ' selected' : ''}>${r}</option>`).join('')}</select></label>
      <label>Manzil (tuman, ko'cha, uy)<input name="addr" value="${esc(S.addr)}" placeholder="Tuman, ko'cha, uy" autocomplete="street-address"></label>
      <label>Qachon yetkazamiz?</label>
      <div class="chips">${['Bugun', 'Ertaga', 'Boshqa kun'].map(v => chip('when', v, S.when)).join('')}</div>
      ${S.when === 'Boshqa kun' ? `<input name="date" type="date" value="${esc(S.date)}">` : ''}
      <label>Vaqt<select name="slot">${['10:00–13:00', '13:00–17:00', '17:00–21:00'].map(v => `<option${v === S.slot ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>Izoh (ixtiyoriy)<textarea name="note" rows="2">${esc(S.note)}</textarea></label>
      <div class="err">${esc(S.err)}</div>
      <button class="sbtn" type="button" data-a="next">Davom etish →</button>
      <button class="sbtn alt" type="button" data-a="back">Orqaga</button>`;
  } else if (s === 2) {
    h += `<h2>To'lov 💳</h2>
      <div class="chips">${['Naqd', 'Karta'].map(v => chip('pay', v, S.pay)).join('')}</div>
      <div class="sum-box">${summary()}</div>
      <div class="tot"><span>Jami</span><b>${fmt(total())} so'm</b></div>
      <div class="err">${esc(S.err)}</div>
      <button class="sbtn" type="button" data-a="confirm">Buyurtmani tasdiqlash ✅</button>
      <button class="sbtn alt" type="button" data-a="back">Orqaga</button>`;
  } else {
    h += `<div class="done"><div class="big">🎉</div><h2>Rahmat, ${esc(S.name)}!</h2>
      <p>Buyurtmangiz qabul qilindi. Tez orada siz bilan bog'lanamiz.</p>
      <a class="sbtn alt" href="${TG}" target="_blank" rel="noopener">Telegramda yozish ✈️</a>
      <button class="sbtn" type="button" data-a="again">Yangi buyurtma</button></div>`;
  }
  $('#sh').innerHTML = h;
  $('#sh').scrollTop = 0;
}

function open() {
  S.step = 0;
  S.err = '';
  render();
  $('#ov').classList.add('on');
}

function close() {
  $('#ov').classList.remove('on');
  updateBar();
}

function validate() {
  const digits = S.phone.replace(/\D/g, '');
  if (!S.name.trim()) return 'Ismingizni yozing';
  if (digits.length < 9) return "Telefon raqamni to'liq yozing";
  if (!S.addr.trim()) return 'Manzilni yozing';
  if (S.when === 'Boshqa kun' && !S.date) return 'Sanani tanlang';
  return '';
}

// Lokatsiyani brauzerdan olib, viloyat va manzilni o'zi to'ldiradi
function matchRegion(state, city) {
  const n = x => String(x || '').toLowerCase().replace(/tashkent/g, 'toshkent').replace(/[^a-z]/g, '');
  const s = n((state || '') + ' ' + (city || ''));
  const cands = REGIONS.filter(r => s.includes(n(r.split(' ')[0])));
  const wantsViloyat = s.includes('viloyat');
  return cands.find(r => /viloyat/i.test(r) === wantsViloyat) || cands[0] || '';
}

function locate() {
  if (!navigator.geolocation) return toast("Brauzeringiz lokatsiyani qo'llab-quvvatlamaydi");
  toast('Lokatsiya aniqlanmoqda...');
  navigator.geolocation.getCurrentPosition(async pos => {
    S.lat = pos.coords.latitude;
    S.lng = pos.coords.longitude;
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=uz&lat=${S.lat}&lon=${S.lng}`);
      const a = (await r.json()).address || {};
      S.region = matchRegion(a.state, a.city || a.town || a.county) || S.region;
      const parts = [a.road, a.house_number, a.neighbourhood || a.suburb || a.quarter, a.city_district || a.county];
      S.addr = parts.filter(Boolean).join(', ') || S.addr;
      toast('Lokatsiya aniqlandi ✅');
    } catch (err) {
      toast("Manzilni qo'lda yozing");
    }
    render();
  }, () => toast("Lokatsiyaga ruxsat berilmadi. Manzilni qo'lda yozing"),
  { enableHighAccuracy: true, timeout: 10000 });
}

async function submitOrder(btn) {
  btn.disabled = true;
  btn.textContent = 'Yuborilmoqda...';
  const payload = {
    name: S.name.trim(),
    phone: S.phone.trim(),
    region: S.region,
    address: S.addr.trim(),
    when: S.when === 'Boshqa kun' ? S.date : S.when,
    slot: S.slot,
    payment: S.pay,
    note: S.note.trim(),
    lat: S.lat,
    lng: S.lng,
    items: Object.entries(cart).map(([n, q]) => ({ name: n, qty: q, price: byName(n).p })),
    total: total()
  };
  try {
    const res = await fetch(ORDER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    cart = {};
    save();
    updateBar();
    S.step = 3;
    S.err = '';
    render();
  } catch (err) {
    S.err = "Xatolik yuz berdi. Qayta urinib ko'ring yoki Telegram orqali yozing: @golden_electronics_uz";
    render();
  }
}

// ====== EVENTLAR ======

$('#grid').addEventListener('click', e => {
  const b = e.target.closest('[data-add]');
  if (b) addToCart(b.dataset.add);
});

$('#cartBtn').addEventListener('click', open);
$('#bar').addEventListener('click', open);
$('#ov').addEventListener('click', e => { if (e.target.id === 'ov') close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

function onField(e) {
  const t = e.target;
  if (t.name && t.name in S) S[t.name] = t.value;
}
$('#sh').addEventListener('input', onField);
$('#sh').addEventListener('change', onField);

$('#sh').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const a = b.dataset.a;

  if (a === 'close') return close();

  if (a === 'inc' || a === 'dec') {
    const n = b.dataset.n;
    cart[n] = (cart[n] || 0) + (a === 'inc' ? 1 : -1);
    if (cart[n] <= 0) delete cart[n];
    save();
    if (!count()) return close();
    return render();
  }

  if (a === 'set') { S[b.dataset.k] = b.dataset.v; return render(); }
  if (a === 'back') { S.step--; S.err = ''; return render(); }

  if (a === 'next') {
    if (S.step === 1) {
      S.err = validate();
      if (S.err) return render();
      saveCustomer();
    }
    S.err = '';
    S.step++;
    render();
    if (S.step === 1 && !S.lat) locate();
    return;
  }

  if (a === 'locate') return locate();
  if (a === 'confirm') return submitOrder(b);
  if (a === 'again') { S.step = 0; S.note = ''; close(); }
});

// ====== ANIMATSIYA ======
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) {
    en.target.classList.add('in');
    io.unobserve(en.target);
  }
}), { threshold: 0.12 });

function observe() {
  document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
}

// ====== START ======
refresh();
updateBar();
observe();
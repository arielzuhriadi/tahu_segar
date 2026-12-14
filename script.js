/* ====== PENGATURAN TOKO (ubah di sini) ====== */
const CONFIG = {
  whatsapp: '6285375360330',     // nomor WA penjual, format 62xxxxxxxxxx
  freeShippingMin: 100000,       // minimal belanja gratis ongkir
  shippingFee: 12000             // ongkir jika belum mencapai minimal
};

const PRODUCTS = [
  { id: 1, name: 'Tahu Putih Segar 500 g', cat: 'satuan', price: 12000, img: 'img/tahu-1.jpg', badge: 'Terlaris', desc: 'Tahu putih padat, dibuat pagi ini. Cocok digoreng, ditumis, atau dikukus.' },
  { id: 2, name: 'Tahu Putih Segar 1 kg', cat: 'satuan', price: 22000, img: 'img/tahu-2.jpg', desc: 'Ukuran hemat untuk keluarga atau warung makan.' },
  { id: 3, name: 'Tahu Potong Dadu 500 g', cat: 'satuan', price: 14000, img: 'img/tahu-2.jpg', desc: 'Sudah dipotong dadu, langsung siap masuk sup atau tumisan.' },
  { id: 4, name: 'Paket Keluarga 3 kg', cat: 'paket', price: 62000, img: 'img/tahu-1.jpg', badge: 'Hemat', desc: 'Tiga kilo tahu segar untuk satu minggu. Lebih murah per kilo.' },
  { id: 5, name: 'Paket Warung 10 kg', cat: 'paket', price: 200000, img: 'img/tahu-2.jpg', desc: 'Untuk usaha kuliner. Gratis ongkir dan bisa dijadwalkan langganan.' },
  { id: 6, name: 'Paket Coba Dulu 1 kg', cat: 'paket', price: 20000, img: 'img/tahu-1.jpg', badge: 'Baru', desc: 'Belum pernah mencoba? Mulai dari satu kilo dengan harga khusus.' }
];

/* Rincian harga 1 kg (angka contoh, ganti dengan data asli usaha Anda) */
const COSTS = [
  { label: 'Kedelai', pct: 48, color: '#4d8a0b', note: 'Bahan baku utama, dibeli dari pemasok langganan.' },
  { label: 'Tenaga pembuat', pct: 24, color: '#7ac61f', note: 'Upah orang-orang yang membuat tahu setiap pagi.' },
  { label: 'Bahan bakar & air', pct: 10, color: '#c9a227', note: 'Kayu/gas dan air bersih untuk memasak dan merendam.' },
  { label: 'Kemasan & antar', pct: 8, color: '#16221b', note: 'Plastik, kardus, dan ongkos kurir.' },
  { label: 'Keuntungan usaha', pct: 10, color: '#b9b39b', note: 'Untuk menjaga dapur tetap berjalan dan berkembang.' }
];

/* ====== HELPER ====== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rp = n => 'Rp' + n.toLocaleString('id-ID');
let cart = [];
try { cart = JSON.parse(localStorage.getItem('tahu-cart') || '[]'); } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem('tahu-cart', JSON.stringify(cart)); } catch (e) { } };
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }

/* ====== PRODUK ====== */
function renderProducts(filter = 'semua') {
  const list = PRODUCTS.filter(p => filter === 'semua' || p.cat === filter);
  $('#grid').innerHTML = list.map(p => `
    <article class="card reveal">
      <div class="ph"><img src="${p.img}" alt="${p.name}" loading="lazy">${p.badge ? `<span class="badge">${p.badge}</span>` : ''}</div>
      <div class="body">
        <h3>${p.name}</h3><p>${p.desc}</p>
        <div class="buy"><span class="price-tag">${rp(p.price)}</span><button class="add" data-id="${p.id}">+ Keranjang</button></div>
      </div>
    </article>`).join('');
  observe();
}
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('.chip').forEach(c => c.classList.toggle('active', c === b));
  renderProducts(b.dataset.f);
});
$('#grid').addEventListener('click', e => {
  const b = e.target.closest('.add'); if (!b) return;
  addToCart(+b.dataset.id);
});

/* ====== KERANJANG ====== */
function addToCart(id) {
  const it = cart.find(i => i.id === id);
  it ? it.qty++ : cart.push({ id, qty: 1 });
  save(); renderCart(); toast('Ditambahkan ke keranjang');
}
function changeQty(id, d) {
  const it = cart.find(i => i.id === id); if (!it) return;
  it.qty += d; if (it.qty <= 0) cart = cart.filter(i => i.id !== id);
  save(); renderCart();
}
function totals() {
  const subtotal = cart.reduce((s, i) => s + PRODUCTS.find(p => p.id === i.id).price * i.qty, 0);
  const ship = subtotal === 0 ? 0 : (subtotal >= CONFIG.freeShippingMin ? 0 : CONFIG.shippingFee);
  return { subtotal, ship, total: subtotal + ship };
}
function renderCart() {
  const { subtotal, ship, total } = totals();
  $('#cartCount').textContent = cart.reduce((s, i) => s + i.qty, 0);
  $('#items').innerHTML = cart.length ? cart.map(i => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return `<div class="item">
      <img src="${p.img}" alt="">
      <div><h4>${p.name}</h4><small>${rp(p.price)}</small>
        <div class="qty"><button data-a="dec" data-id="${p.id}" aria-label="Kurangi">−</button><span>${i.qty}</span><button data-a="inc" data-id="${p.id}" aria-label="Tambah">+</button></div></div>
      <div style="text-align:right"><b>${rp(p.price * i.qty)}</b><br><button class="rm" data-a="rm" data-id="${p.id}">Hapus</button></div>
    </div>`;
  }).join('') : '<p class="empty">Keranjang masih kosong.</p>';
  $('#subtotal').textContent = rp(subtotal);
  $('#shipCost').textContent = ship ? rp(ship) : (subtotal ? 'Gratis' : 'Rp0');
  $('#total').textContent = rp(total);
  $('#checkoutBtn').disabled = !cart.length;
  const left = CONFIG.freeShippingMin - subtotal;
  $('#shipMsg').textContent = left > 0 ? `Tambah ${rp(left)} lagi untuk gratis ongkir.` : 'Selamat, ongkir Anda gratis!';
  $('#shipFill').style.width = Math.min(100, subtotal / CONFIG.freeShippingMin * 100) + '%';
}
$('#items').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const id = +b.dataset.id;
  if (b.dataset.a === 'inc') changeQty(id, 1);
  if (b.dataset.a === 'dec') changeQty(id, -1);
  if (b.dataset.a === 'rm') changeQty(id, -999);
});

const drawer = $('#drawer'), overlay = $('#overlay');
function openCart() { drawer.classList.add('show'); overlay.classList.add('show'); drawer.setAttribute('aria-hidden', 'false'); }
function closeCart() { drawer.classList.remove('show'); overlay.classList.remove('show'); drawer.setAttribute('aria-hidden', 'true'); }
$('#openCart').onclick = openCart; $('#closeCart').onclick = closeCart; overlay.onclick = closeCart;

/* ====== CHECKOUT -> WHATSAPP ====== */
const modal = $('#modal');
$('#checkoutBtn').onclick = () => { closeCart(); modal.classList.add('show'); modal.setAttribute('aria-hidden', 'false'); };
$('#cancelCheckout').onclick = () => { modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); };
$('#checkoutForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target), t = totals();
  const lines = cart.map(i => { const p = PRODUCTS.find(x => x.id === i.id); return `• ${p.name} x${i.qty} = ${rp(p.price * i.qty)}`; });
  const msg = `Halo, saya mau pesan:\n${lines.join('\n')}\n\nSubtotal: ${rp(t.subtotal)}\nOngkir: ${t.ship ? rp(t.ship) : 'Gratis'}\nTotal: ${rp(t.total)}\n\nNama: ${f.get('nama')}\nHP: ${f.get('hp')}\nAlamat: ${f.get('alamat')}\nCatatan: ${f.get('catatan') || '-'}`;
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  cart = []; save(); renderCart(); e.target.reset();
  modal.classList.remove('show'); toast('Pesanan dikirim ke WhatsApp');
});
modal.addEventListener('click', e => { if (e.target === modal) $('#cancelCheckout').click(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); $('#cancelCheckout').click(); } });

/* ====== NAV MOBILE ====== */
$('#burger').onclick = e => { const o = $('#nav').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
$$('#nav a').forEach(a => a.onclick = () => $('#nav').classList.remove('open'));

/* ====== HARGA JUJUR ====== */
$('#bar').innerHTML = COSTS.map(c => `<i style="background:${c.color}" data-w="${c.pct}" title="${c.label} ${c.pct}%"></i>`).join('');
$('#legend').innerHTML = COSTS.map(c => `<li><span class="dot" style="background:${c.color}"></span><span><b>${c.label} · ${c.pct}%</b>${c.note}</span></li>`).join('');

/* ====== ANIMASI SAAT SCROLL ====== */
let io;
function observe() {
  if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(e => e.classList.add('in')); return; }
  io = io || new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target; el.classList.add('in'); io.unobserve(el);
    if (el.id === 'bar') $$('i', el).forEach(i => i.style.width = i.dataset.w + '%');
    $$('.count', el).forEach(countUp);
  }), { threshold: .2 });
  $$('.reveal:not(.in), .stat, #bar').forEach(el => { if (!el.dataset.o) { el.dataset.o = 1; io.observe(el); } });
}
function countUp(el) {
  const to = +el.dataset.to, t0 = performance.now(), d = 1200;
  (function step(t) { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
}
$$('.stat,.kitchen-imgs figure,.section-head').forEach(e => e.classList.add('reveal'));

/* ====== NEWSLETTER (demo, hubungkan ke layanan email Anda) ====== */
$('#newsForm').addEventListener('submit', e => { e.preventDefault(); $('#newsMsg').textContent = 'Terima kasih! Anda sudah terdaftar.'; e.target.reset(); });

/* ====== INIT ====== */
$('#freeLabel').textContent = rp(CONFIG.freeShippingMin);
$('#waLink').href = `https://wa.me/${CONFIG.whatsapp}`;
renderProducts(); renderCart(); observe();

const escapeHTML = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
const money = (n) => 'Rp' + n.toLocaleString('id-ID');
const paths = {
  heart:
    'M20.4 4.9a5.55 5.55 0 0 0-7.85 0L12 5.5l-.55-.6a5.55 5.55 0 0 0-7.85 7.85L12 21l8.4-8.25a5.55 5.55 0 0 0 0-7.85Z',
  search: 'M18.6 10.6a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2.3 5.7 5 5',
  bag: 'M4.5 7.5h15L21 21H3L4.5 7.5ZM8.5 9V6a3.5 3.5 0 0 1 7 0v3',
  x: 'M5 5l14 14M19 5 5 19',
  menu: 'M3 6h18M3 12h18M3 18h18',
  up: 'M5 19 19 5M5 5h14v14',
  left: 'M21 12H3m7-7-7 7 7 7',
  right: 'M3 12h18m-7-7 7 7-7 7',
  sliders:
    'M2 7h5m4 0h11M2 17h11m4 0h5M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
};
const icon = (key) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
$$('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
$$('[data-brand]').forEach((el) => (el.textContent = shop.brand));
$$('[data-home]').forEach((el) => (el.href = home + '#beranda'));
// Both menu views use the PageList links, including their editor-defined order.
const pageNav = $('nav');
if (!pageNav.querySelector('a')) {
  const start = document.createElement('a');
  start.href = home || '#beranda';
  start.textContent = 'Beranda';
  pageNav.append(start);
}
const menuLinks = [...pageNav.querySelectorAll('a')];
function fitMenu() {
  root.classList.remove('compact-menu');
  if (pageNav.offsetWidth && pageNav.scrollWidth > pageNav.clientWidth + 2)
    root.classList.add('compact-menu');
}
window.addEventListener('resize', fitMenu);
document.fonts?.ready.then(fitMenu);
fitMenu();

const namespace = 'laju:contempo:' + (preview ? 'preview:' : 'store:');
function restore(key) {
  try {
    const rows = JSON.parse(localStorage.getItem(namespace + key));
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}
function validItem(p) {
  return (
    p &&
    typeof p.name === 'string' &&
    typeof p.id === 'string' &&
    Number.isSafeInteger(p.price) &&
    p.price >= 0 &&
    Array.isArray(p.sizes) &&
    (preview
      ? p.id.startsWith('post-') && Number.isInteger(p.tile) && p.tile >= 0 && p.tile < 4
      : p.id.startsWith('post-') &&
        typeof p.image === 'string' &&
        (!p.image || !!validUrl(p.image)))
  );
}
const refresh = (p) => products.find((item) => item.id === p.id) || p;
let saved = restore('saved').filter(validItem).map(refresh);
let cart = restore('cart')
  .filter(
    (row) => validItem(row?.item) && Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99,
  )
  .map((row) => ({ ...row, item: refresh(row.item) }))
  .filter((row) => row.item.price > 0 && row.item.sizes.includes(row.size));
function persist() {
  $('#count').textContent = cart.reduce((n, row) => n + row.qty, 0);
  $('#liked').hidden = !saved.length;
  $('#liked').textContent = saved.length;
  try {
    localStorage.setItem(namespace + 'saved', JSON.stringify(saved));
    localStorage.setItem(namespace + 'cart', JSON.stringify(cart));
  } catch {
    $('#storage-notice').hidden = false;
  }
}
persist();
const find = (id) => [...products, ...saved].find((item) => item.id === id);
const e = escapeHTML;
const meta = (p) => [p.category, p.color].filter(Boolean).map(e).join(' · ');
const photo = (p) =>
  !p.image && !Number.isInteger(p.tile)
    ? '<span class="shoe missing">Foto belum tersedia</span>'
    : Number.isInteger(p.tile)
      ? `<span class="shoe" role="img" aria-label="${e(p.name)}" data-tile="${e(p.tile)}"></span>`
      : `<span class="shoe"><img src="${e(validUrl(p.image))}" alt="${e(p.name)}"/></span>`;
const priceTag = (p) =>
  !p.price
    ? '<div class="price">Tanyakan harga</div>'
    : `<div class="price">${money(p.price)}${p.old > p.price ? ' <del>' + money(p.old) + '</del>' : ''}</div>`;
const saveButton = (p) =>
  `<button class="icon save" data-action="save" data-id="${e(p.id)}" aria-pressed="${saved.some((s) => s.id === p.id)}" aria-label="Favorit ${e(p.name)}">${icon('heart')}</button>`;
const openAttr = (p) => `data-action="open" data-id="${e(p.id)}"`;
const empty = (text) => `<p class="empty">${text}</p>`;
function card(p) {
  const badge = p.old ? '−' + Math.round(100 - (100 * p.price) / p.old) + '%' : p.badge;
  return `<article class="card">
    <div class="tile">
      <button class="open" ${openAttr(p)} aria-label="Lihat ${e(p.name)}">${photo(p)}</button>
      ${badge ? '<span class="badge ' + (p.old ? 'discount' : '') + '">' + e(badge) + '</span>' : ''}
      ${saveButton(p)}
    </div>
    <h3>${p.url ? '<a href="' + e(validUrl(p.url)) + '">' + e(p.name) + '</a>' : '<button ' + openAttr(p) + '>' + e(p.name) + '</button>'}</h3>
    <small>${meta(p)}</small>${priceTag(p)}
  </article>`;
}

let slide = 0;
function showcase(step = 0) {
  slide = (slide + step + products.length) % products.length;
  const p = products[slide];
  $('#showcase').hidden = false;
  $('#series').textContent = 'Koleksi ' + p.category;
  $('#model').textContent = p.name;
  $('#model').classList.toggle('long', p.name.length > 11);
  $('#tagline').textContent = p.description || p.color;
  $('#bigshoe').innerHTML = photo(p);
  $('#bigshoe .shoe').classList.add('enter');
  $('.slider').hidden = products.length < 2;
  $('#now').textContent = String(slide + 1).padStart(2, '0');
  $('#total').textContent = String(products.length).padStart(2, '0');
  $('.meter b').style.width = (100 * (slide + 1)) / products.length + '%';
}
// Swiping the shoe changes slides. Leave vertical scrolling to the browser.
let swipeOrigin;
$('#bigshoe').addEventListener(
  'touchstart',
  (event) => {
    swipeOrigin = event.touches.length === 1 ? event.touches[0] : null;
  },
  { passive: true },
);
$('#bigshoe').addEventListener(
  'touchend',
  (event) => {
    if (!swipeOrigin || products.length < 2) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - swipeOrigin.clientX;
    const dy = end.clientY - swipeOrigin.clientY;
    swipeOrigin = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (event.cancelable) event.preventDefault();
      showcase(dx < 0 ? 1 : -1);
    }
  },
  { passive: false },
);
const categories = [...new Set(products.map((p) => p.category))];
const defaults = { category: '', sale: false, size: '', order: '' };
let filter = { ...defaults };
function render() {
  $('#koleksi').hidden = false;
  const visible = products.filter(
    (p) =>
      (!filter.category || p.category === filter.category) &&
      (!filter.sale || p.old) &&
      (!filter.size || p.sizes.includes(filter.size)),
  );
  if (filter.order) visible.sort((a, b) => (a.price - b.price) * (filter.order === 'low' ? 1 : -1));
  $('#heading').textContent = query
    ? 'Hasil pencarian “' + query + '”'
    : filter.sale
      ? 'Sepatu Promo'
      : shop.heading;
  $('#categories').innerHTML = ['', ...categories]
    .map(
      (cat) =>
        `<button class="pill ${filter.category === cat ? 'active' : ''}" aria-pressed="${filter.category === cat}" data-action="category" data-cat="${e(cat)}">${e(cat || 'Semua')}</button>`,
    )
    .join('');
  const tags = [
    filter.sale && 'Promo',
    filter.size && 'EU ' + filter.size,
    filter.order && (filter.order === 'low' ? 'Termurah' : 'Termahal'),
  ].filter(Boolean);
  $('#criteria').innerHTML = tags.length
    ? e(tags.join(' · ')) + '<button data-action="reset">Hapus filter</button>'
    : '';
  $('.cards').innerHTML =
    visible.map(card).join('') ||
    empty(
      products.length
        ? 'Belum ada sepatu yang cocok. Coba ubah filter.'
        : query
          ? 'Tidak ada postingan yang cocok. Coba kata kunci lain.'
          : 'Belum ada produk di halaman ini.',
    );
}
const panel = $('#panel');
const content = $('#laju-content');
function show(title, body, wide = false) {
  $('#panel-title').textContent = title;
  panel.classList.toggle('wide', wide);
  content.innerHTML = body;
  if (!panel.open) panel.showModal();
  document.body.classList.add('laju-locked');
  panel.scrollTop = 0;
  $('.panel-bar button').focus({ preventScroll: true });
}
panel.addEventListener('close', () => document.body.classList.remove('laju-locked'));
panel.addEventListener('click', (event) => {
  if (event.target !== panel) return;
  const b = panel.getBoundingClientRect();
  if (
    event.clientX < b.left ||
    event.clientX > b.right ||
    event.clientY < b.top ||
    event.clientY > b.bottom
  )
    panel.close();
});
const guide =
  '<p>Letakkan tumit di tepi kertas. Tandai ujung jari terpanjang, lalu ukur jaraknya dari tepi dalam sentimeter.</p><p>Ukur kedua kaki dan gunakan hasil yang lebih panjang. Sebutkan panjang kaki saat memesan agar penjual bisa mencocokkannya dengan ukuran EU model pilihanmu.</p>';
function detail(p) {
  const postLink =
    p.url && view !== 'post'
      ? '<a class="link post-link" href="' + e(validUrl(p.url)) + '">Buka postingan produk ↗</a>'
      : '';
  if (!p.price || !p.sizes.length) {
    const message = encodeURIComponent(
      'Halo ' + shop.brand + ', boleh minta info harga dan ukuran ' + p.name + '?',
    );
    const ask = hasPhone
      ? '<a class="main-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' +
        shop.whatsapp +
        '?text=' +
        message +
        '">Tanya Penjual</a>'
      : '<p>Harga atau ukuran belum lengkap. Produk belum dapat dipesan.</p>';
    return `<div class="detail"><div class="tile">${photo(p)}${saveButton(p)}</div><div><small>${meta(p)}</small><h2>${e(p.name)}</h2>${priceTag(p)}<p class="description">${e(p.description)}</p>${ask}${postLink}</div></div>`;
  }

  return `<div class="detail">
    <div class="tile">${photo(p)}${saveButton(p)}</div>
    <div><small>${meta(p)}</small><h2>${e(p.name)}</h2>${priceTag(p)}
      <p class="description">${e(p.description)}</p>
      <strong>Pilih ukuran (EU)</strong>
      <div class="sizes">${p.sizes.map((s) => `<button data-action="size" data-size="${e(s)}" aria-pressed="false">${e(s)}</button>`).join('')}</div>
      <details><summary>Panduan ukuran</summary>${guide}</details>
      <button data-action="add" data-id="${e(p.id)}" class="main-btn" disabled>Masukkan Keranjang ${icon('bag')}</button>${postLink}
    </div>
  </div>`;
}
function lines(items) {
  return items
    .map(
      (p) => `<button class="line" ${openAttr(p)}><span class="thumb">${photo(p)}</span>
    <span class="info"><strong>${e(p.name)}</strong><small>${meta(p)}</small>${p.price ? money(p.price) : 'Tanyakan harga'}</span>${icon('up')}</button>`,
    )
    .join('');
}
function showSearch() {
  show('Cari produk', '<div class="mobile-search"></div><div id="results"></div>');
  const form = searchForm.cloneNode(true);
  $('.mobile-search').append(form);
  const input = form.elements.q;
  input.focus();
  input.select();
  input.onkeydown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      panel.close();
    }
  };
  input.oninput = () => {
    const q = input.value.trim().toLocaleLowerCase('id');
    const matches = products.filter((p) =>
      [p.name, p.color, p.category].join(' ').toLocaleLowerCase('id').includes(q),
    );
    $('#results').innerHTML = matches.length
      ? '<small>Saran dari halaman ini</small>' + lines(matches.slice(0, 5))
      : '';
  };
  input.oninput();
}
// Let the Blogger search form submit normally, even when the current page has no products.
root.addEventListener('submit', (event) => {
  if (!event.target.matches('.blog-search')) return;
  const input = event.target.elements.q;
  input.value = input.value.trim();
  if (!input.value) {
    event.preventDefault();
    input.focus();
    return;
  }
  if (preview) {
    event.preventDefault();
    const next = new URL(location.href);
    next.search = '';
    next.searchParams.set('q', input.value);
    next.hash = 'koleksi';
    location.assign(next.href);
  }
});
function showFilters() {
  const sizes = [...new Set(products.flatMap((p) => p.sizes))].sort((a, b) =>
    a.localeCompare(b, 'id', { numeric: true }),
  );
  show(
    'Filter koleksi',
    `
    <label for="order">Urutkan</label><select id="order">
      <option value="">Terbaru</option><option value="low">Harga terendah</option><option value="high">Harga tertinggi</option>
    </select>
    <label for="size-filter">Ukuran EU</label><select id="size-filter"><option value="">Semua ukuran</option>
      ${sizes.map((size) => '<option>' + e(size) + '</option>').join('')}</select>
    <label><input id="sale" type="checkbox"/> Hanya produk promo</label>
    <button class="main-btn" data-action="apply">Terapkan</button>
    <button class="line" data-action="reset">Hapus semua filter</button>`,
  );
  $('#sale').checked = filter.sale;
  $('#size-filter').value = filter.size;
  $('#order').value = filter.order;
}
function showCart() {
  const total = cart.reduce((sum, r) => sum + r.item.price * r.qty, 0);
  const entries = cart
    .map(
      ({ item: p, size, qty }, i) =>
        `<div class="line"><div class="thumb">${photo(p)}</div><div class="info"><strong>${e(p.name)}</strong>
    <small>EU ${e(size)} · ${e(p.color)}</small>${money(p.price * qty)}
    <div class="steps"><button data-action="minus" data-index="${i}" aria-label="Kurangi" ${qty === 1 ? 'disabled' : ''}>−</button>${qty}
    <button data-action="plus" data-index="${i}" aria-label="Tambah" ${qty === 99 ? 'disabled' : ''}>+</button>
    <button data-action="remove" data-index="${i}">Hapus</button></div></div></div>`,
    )
    .join('');
  show(
    'Keranjang',
    cart.length
      ? entries +
          `
    <div class="row subtotal"><strong>Subtotal</strong><strong>${money(total)}</strong></div>
    <small>Ongkos kirim dan ketersediaan dikonfirmasi penjual.</small>
    ${checkoutButton()}`
      : empty('Keranjangmu masih kosong.') +
          '<button class="main-btn" data-action="all">Lihat Koleksi</button>',
  );
}
function checkoutButton() {
  const msg = [
    'Halo ' + shop.brand + ', saya ingin memesan:',
    ...cart.map(
      ({ item: p, size, qty }) =>
        `${p.name}${p.color ? ' (' + p.color + ')' : ''} · EU ${size} × ${qty} = ${money(p.price * qty)}${p.url ? '\n' + p.url : ''}`,
    ),
    'Subtotal ' + money(cart.reduce((sum, r) => sum + r.item.price * r.qty, 0)),
    'Boleh dibantu cek stok dan ongkir?',
  ].join('\n\n');
  if (!hasPhone)
    return (
      '<p class="muted">Nomor WhatsApp toko belum diatur. Pesanan belum bisa dikirim.</p><textarea readonly aria-label="Ringkasan pesanan">' +
      e(msg) +
      '</textarea>'
    );
  const url = 'https://wa.me/' + shop.whatsapp + '?text=' + encodeURIComponent(msg);
  return (
    '<a class="main-btn" id="wa-checkout" href="' +
    e(url) +
    '" target="_blank" rel="noopener noreferrer">Checkout via WhatsApp ' +
    icon('up') +
    '</a>'
  );
}
function jump(sale) {
  panel.close();
  if (view !== 'home') {
    location.href = home + (sale ? '#promo' : '#koleksi');
    return;
  }
  filter = { ...defaults, sale };
  render();
  $('#koleksi').scrollIntoView();
}
root.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  event.preventDefault();
  const { action, id, index, cat } = button.dataset;
  const p = find(id);
  switch (action) {
    case 'prev':
      showcase(-1);
      break;
    case 'next':
      showcase(1);
      break;
    case 'featured':
      show('Detail produk', detail(products[slide]), true);
      break;
    case 'open':
      if (p) show('Detail produk', detail(p), true);
      break;
    case 'close':
      panel.close();
      break;
    case 'menu': {
      show('Menu', '');
      for (const link of menuLinks) {
        const copy = link.cloneNode(true);
        copy.className = 'line';
        copy.addEventListener('click', () => panel.close());
        content.append(copy);
      }
      break;
    }
    case 'guide':
      show('Panduan ukuran', guide);
      break;
    case 'help':
      show(
        'Cara pesan',
        '<ol><li>Buka produk dan pilih ukuran EU.</li><li>Masukkan sepatu ke keranjang dan periksa jumlahnya.</li><li>Klik Checkout via WhatsApp, lalu kirim draf pesan untuk membahas stok, pembayaran, dan pengiriman dengan penjual.</li></ol>' +
          (!hasPhone ? '<p>Nomor WhatsApp toko belum diatur.</p>' : ''),
      );
      break;
    case 'all':
    case 'sale':
      jump(action === 'sale');
      break;
    case 'category':
      filter.category = cat;
      render();
      break;
    case 'filter':
      showFilters();
      break;
    case 'apply':
      Object.assign(filter, {
        sale: $('#sale').checked,
        size: $('#size-filter').value,
        order: $('#order').value,
      });
      panel.close();
      render();
      break;
    case 'reset':
      filter = { ...defaults };
      panel.close();
      render();
      break;
    case 'search':
      showSearch();
      break;
    case 'likes':
      show('Favorit', lines(saved) || empty('Ketuk ikon hati untuk menyimpan sepatu favoritmu.'));
      break;
    case 'save':
      if (!p) break;
      saved = saved.some((s) => s.id === id) ? saved.filter((s) => s.id !== id) : [...saved, p];
      persist();
      $$('.save')
        .filter((b) => b.dataset.id === id)
        .forEach((b) =>
          b.setAttribute(
            'aria-pressed',
            saved.some((s) => s.id === id),
          ),
        );
      break;
    case 'size': {
      const parent = button.closest('.detail');
      parent
        .querySelectorAll('.sizes button')
        .forEach((b) => b.setAttribute('aria-pressed', b === button));
      parent.querySelector('.main-btn').disabled = false;
      break;
    }
    case 'add': {
      const chosen = button.closest('.detail').querySelector('.sizes [aria-pressed=true]')
        ?.dataset.size;
      if (!p || !p.sizes.includes(chosen)) break;
      const row = cart.find((r) => r.item.id === id && r.size === chosen);
      if (row) row.qty = Math.min(99, row.qty + 1);
      else cart.push({ item: p, size: chosen, qty: 1 });
      persist();
      showCart();
      break;
    }
    case 'bag':
      showCart();
      break;
    case 'minus':
    case 'plus':
    case 'remove':
      if (action === 'remove') cart.splice(+index, 1);
      else
        cart[index].qty = Math.min(99, Math.max(1, cart[index].qty + (action === 'plus' ? 1 : -1)));
      persist();
      showCart();
      break;
  }
});

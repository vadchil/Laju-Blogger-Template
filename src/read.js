// Blogger renders these gadgets separately from the storefront.
const root = document.getElementById('lajuStore');
if (!root || document.body.id === 'layout') return;
const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => [...root.querySelectorAll(selector)];
function setting(id, fallback) {
  const field = document.querySelector('#lajuconfig .laju-value-' + id);
  if (field) return field.textContent.trim() || fallback;
  const gadget = document.querySelector('#lajuconfig #HTML' + id);
  return gadget?.querySelector('.laju-value,.widget-content')?.textContent.trim() || fallback;
}
const shop = {
  brand: setting(81, 'Laju'),
  whatsapp: setting(82, '')
    .replace(/[\s()+-]/g, '')
    .replace(/^0/, '62'),
  heading: setting(83, 'Koleksi Sepatu'),
};
const home = root.dataset.home || '';
const preview = root.hasAttribute('data-preview');
const searchForm = $('.blog-search');
const query = searchForm.elements.q.value.trim();
const hasPhone = /^[1-9][0-9]{7,14}$/.test(shop.whatsapp);

const view = root.dataset.view || 'home';
const list = view === 'home' || view === 'list';
function validUrl(value) {
  if (!value) return '';
  try {
    const u = new URL(value, document.baseURI);
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}
function amount(value) {
  const raw = String(value || '')
    .replace(/^\s*rp\.?\s*/i, '')
    .trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,00)?$/.test(raw)) return 0;
  const n = Number(raw.replace(/,00$/, '').replace(/\./g, ''));
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
}
// Each item comes from Blog1. Pages are handled by a separate Blogger branch.
function readItem(entry) {
  const copy = entry.querySelector('.laju-copy');
  const content = copy.content || copy;
  const block = content.querySelector('.laju-product');
  const data = block?.dataset || {};
  const labels = [...entry.querySelectorAll('.laju-label')].map((el) => el.textContent.trim());
  const text = (block || content).cloneNode(true);
  text.querySelectorAll('script,style,template,noscript').forEach((el) => el.remove());
  text.querySelectorAll('br,div,p,li,h2,h3,tr').forEach((el) => el.after('\n'));
  const lines = text.textContent
    .split(/[\r\n|]+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const fields = {},
    notes = [];
  for (const line of lines) {
    const match = line.match(
      /^(harga lama|harga|ukuran|kategori|warna|foto|nama|lencana)\s*[:=]\s*(.+)$/i,
    );
    if (match) fields[match[1].toLowerCase()] = match[2].trim();
    else notes.push(line);
  }
  const link = entry.querySelector('.laju-name');
  const firstImage = (block || content).querySelector('img') || content.querySelector('img');
  const image =
    validUrl(
      fields.foto || firstImage?.getAttribute('data-src') || firstImage?.getAttribute('src'),
    ) || validUrl(entry.dataset.image);
  const price = amount(data.price || fields.harga);
  const old = amount(data.old || fields['harga lama']);
  const sizes = [
    ...new Set(
      (data.sizes || fields.ukuran || '')
        .split(/[,;\s]+/)
        .filter((s) => /^\d{1,2}(?:\.5)?$/.test(s)),
    ),
  ];
  const name = link?.textContent.trim() || data.name || fields.nama || firstImage?.alt || 'Sepatu';
  return {
    id: 'post-' + entry.dataset.id,
    name,
    price,
    sizes,
    image,
    tile: preview && entry.hasAttribute('data-tile') ? Number(entry.dataset.tile) : undefined,
    category:
      data.category || fields.kategori || labels.find((x) => !/^produk$/i.test(x)) || 'Lainnya',
    color: data.color || fields.warna || '',
    old: price && old > price ? old : 0,
    description: notes.join(' ').slice(0, 500),
    badge: data.badge || fields.lencana || '',
    url: validUrl(link?.getAttribute('href')),
  };
}
const products = [];
const rendered = [];
for (const entry of $$('#lajuEntries .laju-entry')) {
  try {
    const item = readItem(entry);
    if (!products.some((p) => p.id === item.id)) products.push(item);
    rendered.push(entry);
  } catch (error) {
    console.warn('Laju: postingan tetap tersedia di bawah katalog.', error);
  }
}

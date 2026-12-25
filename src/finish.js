// Keep Blogger's post links available until the full replacement is ready.
if (list) {
  if (view === 'home' && products.length) showcase();
  render();
  $('.filters').hidden = !products.length;
  if (!products.length && query)
    $('.cards').insertAdjacentHTML(
      'beforeend',
      '<a class="link" href="' + e(home) + '">Lihat semua produk</a>',
    );
} else if (view === 'post' && products.length) {
  $('#single').hidden = false;
  $('#single').innerHTML = detail(products[0]);
}
root.addEventListener(
  'error',
  (event) => {
    const holder = event.target.closest?.('.shoe');
    if (holder && event.target.tagName === 'IMG') {
      holder.classList.add('missing');
      holder.textContent = 'Foto belum tersedia';
    }
  },
  true,
);
for (const entry of rendered) entry.hidden = true;
if ($('#lajuEntries') && !$('#lajuEntries .laju-entry:not([hidden])'))
  $('#lajuEntries').hidden = true;
document.body.classList.add('laju-ready');
if (location.hash === '#koleksi' && list) $('#koleksi').scrollIntoView();

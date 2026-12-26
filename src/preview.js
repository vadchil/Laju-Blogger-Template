// Simulate Blogger routes on GitHub Pages and file://, exclusively for the offline demo.
(() => {
  const params = new URLSearchParams(location.search);
  const q = params.get('q') || '';
  const page = params.get('page');
  const id = params.get('post');
  const root = document.querySelector('#lajuStore');
  const entries = document.querySelector('#lajuEntries');
  const copy = {
    tentang: [
      'Tentang Laju',
      'Laju adalah demo toko sepatu berbasis Blogger. Setiap kartu mewakili satu postingan. Buka produk untuk memilih ukuran atau menyimpannya di favorit.',
    ],
    ukuran: [
      'Panduan Ukuran',
      'Letakkan kaki di atas kertas. Tandai tumit dan ujung jari terpanjang, lalu ukur jaraknya dalam sentimeter. Gunakan ukuran kaki yang lebih panjang saat menanyakan ukuran EU kepada penjual.',
    ],
    pesan: [
      'Cara Pesan',
      'Pilih ukuran sepatu dan tambahkan ke keranjang. Setelah toko mengatur nomor WhatsApp, tombol checkout akan membuka draf pesanan untuk kamu kirim. Demo ini tidak terhubung ke nomor penjual.',
    ],
  };
  if (Object.hasOwn(copy, page)) {
    root.dataset.view = 'page';
    entries.outerHTML =
      '<article class="page-copy wrap"><h1>' +
      copy[page][0] +
      '</h1><div class="page-text"><p>' +
      copy[page][1] +
      '</p></div></article>';
  } else if (id !== null || q) {
    root.dataset.view = id !== null ? 'post' : 'list';
    document.querySelector('.blog-search input').value = q;
    for (const el of entries.querySelectorAll('.laju-entry')) {
      const fields = el.querySelector('template').content.textContent;
      if (
        id !== null
          ? el.dataset.id !== id
          : !(el.textContent + ' ' + fields).toLowerCase().includes(q.toLowerCase())
      )
        el.remove();
    }
  }
  if (Object.hasOwn(copy, page)) {
    document.title = copy[page][0] + ' · Laju';
    if (page === 'tentang' && location.protocol !== 'file:') {
      const link = document.createElement('a');
      link.href = 'produk.html';
      link.textContent = 'Buat postingan produk untuk Blogger';
      link.style.textDecoration = 'underline';
      root.querySelector('.page-text').append(link);
    }
  } else if (id !== null) {
    const product = entries.querySelector('.laju-name');
    document.title = (product ? product.textContent : 'Produk tidak ditemukan') + ' · Laju';
  } else if (q) {
    document.title = 'Pencarian “' + q + '” · Laju';
  }
  for (const link of root.querySelectorAll('nav a')) {
    link.classList.toggle('current', link.getAttribute('href') === (location.search || '?'));
  }
})();

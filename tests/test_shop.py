"""Exercise Blogger-like routes offline. WhatsApp requests are always intercepted."""
import os, sys, tempfile
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from preview import B, H, xml, frame, ROOT

widgets={w.get('id'):w for w in xml.iter(B+'widget')}
assert set(widgets)=={'Blog1','PageList1','HTML81','HTML82','HTML83'}
assert all(w.get('type') not in ['Attribution','Header','FeaturedPost'] for w in widgets.values())
assert widgets['PageList1'].find(".//"+B+"loop[@values='data:links']") is not None
assert widgets['Blog1'].find(".//"+B+"loop[@values='data:posts']") is not None
assert widgets['Blog1'].find(".//"+B+"elseif[@cond='data:view.isPage']") is not None
assert xml.find('.//'+H+'form').get('{http://www.google.com/2005/gml/expr}action')=='data:blog.searchUrl'
assert not xml.findall(".//"+B+"section[@id='lajuproducts']")
assert 'Aero Shift' not in (ROOT/'Laju-Posts.xml').read_text(encoding='utf-8')
base='https://laju.test/'
pages=[('Beranda',base),('Bantuan',base+'p/help.html')]
orders=[]
searches=[]
errors=[]

def post(pid,name,body,single=False):
    tag='div' if single else 'template'
    return f'''<article class="laju-entry" data-id="{pid}">
      <h2><a class="laju-name" href="{base}{pid}.html">{name}</a></h2>
      <{tag} class="laju-copy">{body}</{tag}></article>'''

def site(route):
    url=urlparse(route.request.url)
    if url.scheme=='file':return route.continue_()
    if url.hostname=='wa.me':
        orders.append(url)
        return route.fulfill(status=200,content_type='text/plain',body='Test only')
    if url.hostname!='laju.test':return route.abort()
    if url.path=='/img.webp':return route.fulfill(path=ROOT/'assets/sepatu.webp')
    view='home'
    phone='+62 800-000-0000'
    query=parse_qs(url.query).get('q',[''])[0]
    body='<img src="/img.webp"><div>Harga: Rp499.000</div><div>Ukuran: 39, 40, 41</div><div>Warna: Hitam &amp; Putih</div><div>Kategori: Running</div><p>Mesh ringan</p>'
    html=post(11,'Jalan &amp; Lari',body)
    if url.path=='/search':
        searches.append(query)
        view='list'
        html=post(12,'Model Lain', '<div class="laju-product" data-price="250000" data-sizes="40,41"><p>Nyaman</p></div>') if query=='Model Lain' else ''
    if url.path=='/11.html':
        view='post'
        html=post(11,'Jalan &amp; Lari',body,True)
    if url.path=='/p/help.html':
        view='page'
        html='<article class="page-copy"><h1>Bantuan</h1><div class="page-text">Harga: 125000<br>Ukuran: 39,40</div></article>'
    if url.path=='/empty':html=''
    if url.path=='/missing':html=post(14,'Segera', '<p>Segera hadir</p>')
    if url.path=='/no-phone':phone='Belum diatur'
    if view!='page':html='<div id="lajuEntries" class="wrap">'+html+'</div>'
    return route.fulfill(status=200,content_type='text/html; charset=utf-8',body=frame(view,html,base,query,phone,pages))

def start(folder):
    ctx=pw.chromium.launch_persistent_context(folder,executable_path=os.getenv('CHROMIUM') or None,
            args=['--disable-gpu'],reduced_motion='reduce',viewport={'width':1440,'height':900})
    ctx.route('**/*',site)
    page=ctx.pages[0] if ctx.pages else ctx.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(4000)
    return ctx,page

def click(action):
    page.locator('[data-action="'+action+'"]:visible').first.click()

with sync_playwright() as pw,tempfile.TemporaryDirectory() as folder:
    ctx,page=start(folder)
    page.goto(base)
    assert page.locator('.card').count()==1 and page.inner_text('#model')=='Jalan & Lari'
    assert page.inner_text('#tagline')=='Mesh ringan'
    click('save')
    page.click('.card h3 a')
    page.wait_for_url('**/11.html')
    assert page.locator('.detail').count()==1
    assert page.get_attribute('.save','aria-pressed')=='true'
    assert page.locator('[data-action="add"]').is_disabled()
    page.click('[data-size="40"]')
    click('add')
    click('plus')
    assert '998.000' in page.inner_text('.subtotal')
    click('close')
    page.click('nav a:text("Bantuan")')
    page.wait_for_url('**/p/help.html')
    assert page.is_visible('.page-copy') and not page.locator('.card').count()
    page.fill('.tools input[name=q]','Model Lain')
    page.press('.tools input[name=q]','Enter')
    page.wait_for_url('**/search?*')
    assert searches[-1]=='Model Lain' and page.inner_text('.card h3')=='Model Lain'
    assert not page.is_visible('#showcase')
    assert '250.000' in page.inner_text('.price')
    print('OK product, page, search off home page, permalink, size and subtotal')
    ctx.close()
    ctx,page=start(folder)
    page.goto(base+'p/help.html')
    assert page.inner_text('#liked')=='1' and page.inner_text('#count')=='2'
    click('likes')
    assert 'Jalan & Lari' in page.inner_text('#laju-content')
    click('close')
    click('bag')
    with page.expect_popup() as tab:page.click('#wa-checkout')
    tab.value.wait_for_load_state()
    order=orders[-1]
    assert order.path=='/628000000000',order.path
    msg=parse_qs(order.query)['text'][0]
    assert all(part in msg for part in ['Jalan & Lari','Hitam & Putih','EU 40 × 2','998.000','https://laju.test/11.html']),msg
    tab.value.close()
    print('OK persistence after full browser restart, intercepted WhatsApp click, country code and order')
    page.goto(base+'no-phone')
    click('bag')
    assert not page.locator('a[href*="wa.me"]').count()
    assert 'belum diatur' in page.inner_text('#laju-content')
    click('close')
    click('save')
    page.reload()
    assert page.is_hidden('#liked')
    page.goto(base+'empty')
    assert page.locator('.card').count()==0 and not page.is_visible('#showcase')
    page.goto(base+'missing')
    click('featured')
    assert not page.locator('[data-action="add"]').count()
    click('close')
    print('OK missing number, un-favorite, empty blog, incomplete post')
    for w in [320,390,768,1024,1440]:
        page.set_viewport_size({'width':w,'height':860})
        page.goto(base)
        assert page.evaluate('document.body.scrollWidth')<=w,w
        if w<800:
            click('menu')
            page.click('#laju-content a:text("Bantuan")')
            page.wait_for_url('**/p/help.html')
            click('search')
            page.fill('.mobile-search input','Model Lain')
            page.press('.mobile-search input','Enter')
            page.wait_for_url('**/search?*')
            assert page.inner_text('.card h3')=='Model Lain'
    print('OK 320, 390, 768, 1024, 1440 widths, mobile menu and search')
    page.goto((ROOT/'docs/index.html').as_uri())
    assert page.locator('.card').count()==4
    click('save')
    page.click('nav a:text("Tentang Laju")')
    page.wait_for_selector('.page-copy')
    assert page.inner_text('#liked')=='1'
    page.fill('.tools input','Rimba')
    page.press('.tools input','Enter')
    page.wait_for_url('**?q=Rimba#koleksi')
    assert page.locator('.card').count()==1
    assert not errors,errors
    assert page.inner_text('#liked')=='1'
    page.goto((ROOT/'docs/produk.html').as_uri())
    for key,value in dict(product='Contoh',photo=base+'img.webp',price='345000',sizes='39,40.5',
                             desc='Ringan',category='Running',color='Biru').items():
        page.fill(f'input[name="{key}"],textarea[name="{key}"]',value)
    page.click('form button')
    assert 'data-sizes="39,40.5"' in page.input_value('#result')
    print('OK standalone demo and generator')

    # Exercise project-relative URLs with no connection to GitHub or WhatsApp.
    project = 'https://pages.test/Laju-Blogger-Template/'
    def serve_pages(route):
        name = urlparse(route.request.url).path.removeprefix('/Laju-Blogger-Template/')
        if name not in ('', 'index.html', 'produk.html'):
            return route.fulfill(status=404, body='Not found')
        route.fulfill(path=ROOT/'docs'/(name or 'index.html'), content_type='text/html; charset=utf-8')

    page.route(project+'**', serve_pages)
    page.goto(project)
    assert page.locator('.card').count() == 4
    image = page.locator('meta[property="og:image"]').get_attribute('content')
    assert image.startswith('https://') and (ROOT/'docs/images'/Path(urlparse(image).path).name).is_file()
    page.locator('.card h3 a').nth(1).click()
    assert page.url == project+'?post=1' and page.title() == 'Teras Low · Laju'
    page.click('[data-size="40"]')
    click('add')
    assert '639.200' in page.inner_text('.subtotal')
    assert page.locator('a[href*="wa.me"]').count() == 0
    click('close')
    page.click('nav a:text("Tentang Laju")')
    page.click('.page-text a')
    assert page.url == project+'produk.html'
    page.click('a.brand')
    assert page.url == project+'index.html'
    assert page.inner_text('#count') == '1'
    assert not errors, errors
    print('OK GitHub Pages subpath, product details, cart and generator navigation')
    ctx.close()

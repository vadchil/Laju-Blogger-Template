"""Offline demo only. No sample products or fake page links go into the XML."""
from html import escape
import json, re
from xml.etree import ElementTree as ET
from build import read, data, ROOT
H='{http://www.w3.org/1999/xhtml}'
B='{http://www.google.com/2005/gml/b}'
xml=ET.fromstring(read('Laju-Posts.xml'))
style=xml.find(f".//{H}style[@id='laju-style']").text
code=xml.find(f".//{H}script[@id='laju-script']").text
skin=xml.find(f'.//{B}skin').text
values=dict(re.findall(r'<Variable name="([^"]+)"[^>]*?\bvalue="([^"]*)"',skin))
skin=re.sub(r'\$\(([^)]+)\)',lambda m:values.get(m[1],'initial'),skin)
def frame(view,body,home,query='',phone='',pages=None,preview=False):
    links=''.join(f'<a href="{escape(url)}">{escape(name)}</a>' for name,url in pages)
    nav=f'<div class="section" id="page_list_top"><div class="widget PageList" id="PageList1"><div class="page-links">{links}</div></div></div>'
    search=read('src/search.xml').replace("expr:action='data:blog.searchUrl'",f'action="{home}search"')
    search=re.sub(r"expr:value='[^']+'",lambda m:'value="'+escape(query)+'"',search)
    layout=read('src/layout.html').replace('%%PAGES%%',nav).replace('%%SEARCH%%',search)
    layout=layout.replace('expr:href="data:blog.homepageUrl"',f'href="{home}"')
    layout=re.sub(r'<b:section [^>]*/>','',layout)
    layout=layout.replace('%%BLOG%%','<div id="page_body" class="section main"><div class="widget Blog" id="Blog1">'+body+'</div></div>')
    config=f'<div id="lajuconfig"><div class="laju-value-82">{escape(phone)}</div></div>'
    extra=' data-preview="yes"' if preview else ''
    return f'''<!doctype html><html lang="id"><head><meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <title>Laju • Toko sepatu</title><style>{skin}</style><style>{style}</style></head>
    <body><div id="beranda"></div>{config}<div id="lajuStore" data-view="{view}" data-home="{home}"{extra}>{layout}</div>
    <script>{code}</script></body></html>'''

def demo():
    posts=''
    for i,p in enumerate(json.loads(read('assets/examples.json'))):
        rows=['Harga: '+str(p['price']),'Harga lama: '+str(p['old']),'Ukuran: '+', '.join(p['sizes']),
              'Warna: '+p['color'],'Kategori: '+p['category'],p['description']]
        if p['badge']:rows.append('Lencana: '+p['badge'])
        posts+=f'''<article class="laju-entry" data-id="{i}" data-tile="{i}">
        <a class="laju-name" href="?post={i}">{escape(p['name'])}</a>
        <template class="laju-copy">{'<br>'.join(map(escape,rows))}</template></article>'''
    html=frame('home','<div class="wrap" id="lajuEntries">'+posts+'</div>','?',preview=True,
        pages=[('Beranda','?'),('Tentang Laju','?page=tentang'),('Panduan Ukuran','?page=ukuran'),('Cara Pesan','?page=pesan')])
    metadata = """<meta name="description" content="Coba tema toko online Laju untuk Blogger. Jelajahi katalog sepatu, pilih ukuran dan lihat draf pesanan WhatsApp."/>
    <meta property="og:type" content="website"/>
    <meta property="og:locale" content="id_ID"/>
    <meta property="og:title" content="Laju · Tema toko online untuk Blogger"/>
    <meta property="og:description" content="Dari postingan Blogger ke katalog sepatu dengan keranjang dan draf pesanan WhatsApp."/>
    <meta property="og:image" content="https://vadchil.github.io/Laju-Blogger-Template/images/katalog.png"/>
    <meta property="og:image:alt" content="Katalog sepatu Laju dengan Aero Shift dan empat produk contoh"/>
    <meta name="twitter:card" content="summary_large_image"/>"""
    html=html.replace('<title>Laju • Toko sepatu</title>', '<title>Laju · Demo tema toko online untuk Blogger</title>'+metadata)
    html=html.replace('</head>','<style>#lajuStore{--shoes:url(data:image/webp;base64,'+data('sepatu.webp')+')}</style></head>')
    html=html.replace('<script>','<script>'+read('src/preview.js')+'</script><script>',1)
    with (ROOT/'docs/index.html').open('w',encoding='utf-8',newline='\n') as f:
        f.write(html)
    return html

if __name__=='__main__':
    html=demo()
    print('docs/index.html',len(html.encode()),'bytes')

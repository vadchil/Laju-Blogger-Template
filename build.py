"""Rebuild Laju on an exported Contempo v3 file. Python 3.9+."""
from pathlib import Path
from xml.etree import ElementTree as ET
import base64
import re

ROOT = Path(__file__).resolve().parent
NS = {'b':'http://www.google.com/2005/gml/b'}
def read(name):
    return (ROOT/name).read_text(encoding='utf-8').strip()

def data(name):
    return base64.b64encode((ROOT/'assets'/name).read_bytes()).decode()

def css():
    # Scope the original storefront selectors to avoid touching the built-in blog.
    source = read('src/store.css')
    source = re.sub(r'html \{[^}]+\}|body.locked \{[^}]+\}', '', source)
    source = source.replace('.loaded #source,','').replace('@media (max-width:', '@container (max-width:')
    source = source.replace('vw','cqw').replace('enter ', 'lajuEnter ').replace('.lajuEnter ','.enter ')
    def prefix(match):
        selector = match[1].strip()
        if selector in ('from','to') or selector.startswith('@'):
            return match[0]
        return ', '.join('#lajuStore' if x.strip() in ('body',':root') else '#lajuStore '+x.strip()
                         for x in selector.split(','))+' {'
    source = re.sub(r'(?m)^([ \t]*[a-z*.#:\[].*?(?:,\n[^{}]+)?)[ \t]*\{',prefix,source)
    return source + '\n' + read('src/integration.css')

def script():
    return "(() => {\n'use strict';\n" + '\n'.join(read('src/'+name+'.js') for name in ('read','store','finish')) + '\n})();'

def assets():
    return ('/*\n'+read('assets/OFL.txt')+'\n*/\n'
      '@font-face{font-family:Inter;font-weight:100 900;font-display:swap;'
      'src:url(data:font/woff2;base64,'+data('inter-latin-wght-normal.woff2')+') format("woff2")}')

def build():
    text=read('src/head.xml')+'\n'+read('src/body.xml')
    for key,file in [('LAYOUT','layout.html'),('BLOG','blog.xml'),('SETTINGS','settings.xml'),
                     ('PAGES','pages.xml'),('SEARCH','search.xml'),('LAYOUTCSS','layout.css')]:
        text=text.replace('%%'+key+'%%',read('src/'+file))
    text=text.replace('%%JS%%',script()).replace('%%CSS%%',css()+'\n'+assets())+'\n'
    assert '%%' not in text
    root=ET.fromstring(text)
    for kind in ('widget','section'):
        keys=[el.get('id') for el in root.findall('.//b:'+kind,NS)]
        assert len(keys)==len(set(keys))
    assert len(root.findall('.//b:skin',NS))==1
    return text

if __name__=='__main__':
    xml=build()
    with (ROOT/'Laju-Posts.xml').open('w',encoding='utf-8',newline='\n') as f:
        f.write(xml)
    print('Laju-Posts.xml',len(xml.encode()),'bytes')

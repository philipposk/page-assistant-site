"""Synthetic demo only; optional local Chromium and Python Playwright, no network."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json,pathlib,threading,os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
url=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
        fixture=json.loads((ROOT/'assistant/sample.json').read_text())
        for width,theme in [(320,'light'),(393,'dark'),(1280,'light')]:
            page=browser.new_page(viewport={'width':width,'height':844},color_scheme=theme)
            failures=[];requests=[]
            page.on('pageerror',lambda e: failures.append(str(e)))
            page.on('request',lambda r: requests.append(r.url))
            page.goto(url);page.get_by_role('link',name='Open repository guide').click()
            page.get_by_role('button',name='Use example').click()
            page.get_by_text('3 of 3 excerpts').wait_for()
            assert page.locator('#results li').count()==3
            assert page.evaluate('document.activeElement.id')=='repo-title'
            q=page.get_by_role('searchbox');q.fill('reschedule calendar');assert page.locator('#results li').count()==1
            q.fill('missing feature');page.get_by_text('No matches. Try a different feature name.').wait_for()
            before=len(requests);file=page.locator('#guide-file')
            o=json.loads(json.dumps(fixture));o['sources'][0]['excerpt']='<b>Literal text, not markup</b>'
            file.set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(o).encode()})
            page.get_by_text('Local guide · read-only').wait_for()
            assert page.get_by_text('<b>Literal text, not markup</b>',exact=True).is_visible()
            assert page.locator('#results b').count()==0
            file.set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':b'{}'})
            page.get_by_text('This is not a valid repository guide.',exact=False).wait_for()
            assert page.locator('#results li').count()==3 and before==len(requests)
            assert all(r.startswith(url) for r in requests) and not failures
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
            assert page.evaluate('localStorage.length + sessionStorage.length')==0
            if os.environ.get('PA_GUIDE_SCREENSHOT') and width==393:
                page.get_by_role('button',name='Use example').click()
                page.get_by_text('Example guide · synthetic booking app').wait_for()
                page.screenshot(path=os.environ['PA_GUIDE_SCREENSHOT'],full_page=True)
            setup=page.get_by_role('link',name='View setup instructions')
            setup.focus()
            page.keyboard.press('Enter')
            page.wait_for_url(url+'/#how')
            page.locator('#how').get_by_role('heading',name='Add it in three steps').wait_for()
            assert page.evaluate('document.activeElement.id') in ['', 'how']
            assert all(r.startswith(url) for r in requests) and not failures
            print(f'{width}px {theme}: PASS (home entry, sample, search, empty, local file, invalid, no external traffic, no persistence, no overflow; keyboard opens real Setup section)')
            page.close()
        browser.close()
finally:
    server.shutdown();server.server_close()

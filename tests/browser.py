"""Run from the root with Python Playwright and local Chromium."""
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*_args): pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'public'))) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None, args=['--disable-gpu'])
    ctx=browser.new_context(viewport={'width':1280,'height':930})
    page=ctx.new_page()
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script('window.webkit={messageHandlers:{wearables:{postMessage(o){window.requested=o.action;window.envelope=o}}}};')
    page.goto(f'http://127.0.0.1:{server.server_port}/demo.html')
    sel=page.locator
    expect(sel('#stage')).to_contain_text('Soporte')
    page.click('#missing')
    expect(sel('#fit')).to_be_disabled()
    page.click('#missing')
    page.click('#fit')
    expect(sel('#stage')).to_contain_text('Panel')
    page.click('#fit')
    expect(sel('#stage')).to_contain_text('completo')
    page.click('#undo')
    expect(sel('#stage')).to_contain_text('Panel')
    assert not page.evaluate('indexedDB.databases()')
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.wait_for_function("() => navigator.serviceWorker.controller?.state === 'activated'")
    sel=page.locator
    expect(sel('#measure')).to_be_visible()
    if os.environ.get('SHOTS'):page.screenshot(path='wide.png',full_page=True)
    for w in [320,375,390,410,765,1024]:
        page.set_viewport_size(dict(width=w,height=832))
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),w
        if w==375 and os.environ.get('SHOTS'):page.screenshot(path='small.png',full_page=True)
    page.set_viewport_size(dict(width=390,height=844))
    ctx.set_offline(True)
    page.reload()
    sel('#measure').fill('42')
    page.click('#ok')
    expect(sel('#alert')).to_contain_text('Ajustar')
    sel('#measure').fill('50,2')
    page.click('#ok')
    expect(sel('h1')).to_have_text('Cierra el volumen')
    page.click('#unknown')
    expect(sel('#alert')).to_be_visible()
    sel('#note').fill('Pendiente')
    page.click('#unknown')
    page.click('[data-mode=lab]')
    page.click('#predict')
    expect(sel('output')).to_contain_text('Ángulo visual')
    page.click('[data-mode=build]')
    page.click('#history')
    expect(sel('#body')).to_contain_text('Pendiente de revisar')
    page.click('#close')
    page.click('[data-mode=parts]')
    page.click('#glasses')
    assert page.evaluate('window.requested')=='photo'
    js="""kind=>{let c=document.createElement('canvas');c.width=12;c.height=15;
    window.dispatchEvent(new CustomEvent('wearables:capture',{detail:{
      ...window.envelope,request:kind==='note'?'unsolicited':window.envelope.request,id:'test-'+kind, source:'wearable',kind,occurredAt:new Date().toISOString(),
      text:'Lámina corta <img src=x>',asset:c.toDataURL('image/jpeg')
    }}))}"""
    page.evaluate(js,'note')
    assert sel('#note').input_value()==''
    sel('#note').fill('Lámina corta <img src=x>')
    page.evaluate(js,'photo')
    expect(sel('#removePhoto')).to_be_visible()
    page.click('#part')
    sel('#note').fill('Tornillo')
    page.click('#part')
    sel('#find').fill('lamina')
    expect(sel('#list article')).to_have_count(1)
    expect(sel('#list article img')).to_have_count(1)
    page.click('[data-mode=fit]')
    expect(sel('.assembly')).to_contain_text('Tornillo')
    page.click('#fit')
    expect(sel('#sync')).to_have_text('En el dispositivo')
    page.reload()
    expect(sel('.assembly')).to_contain_text('Lámina corta')
    page.click('#fit')
    expect(sel('h1')).to_contain_text('Montaje registrado')
    page.click('#undoFit')
    expect(sel('.assembly')).to_contain_text('Lámina corta')
    with page.expect_download() as grab:
        page.click('#export')
    data=json.loads(grab.value.path().read_bytes())
    assert len(data['book']['parts'])==2
    assert data['book']['parts'][0]['photoSource']['source']=='wearable'
    assert data['book']['parts'][0]['photo'].startswith('data:image/jpeg;base64,')
    assert data['book']['steps']['0'][0]['reading']['value']==50.2
    for id in ['expressive-biped','mirror-clip','desk-panel']:
        page.select_option('#project',id)
        expect(sel('h1')).to_have_text('Comprueba la escala')
        sel('#measure').fill('50')
        page.click('#ok')
        expect(sel('[data-step="1"]')).to_have_attribute('aria-current','step')
    page.select_option('#project','modular-camera')
    expect(sel('.assembly')).to_contain_text('Lámina corta')
    page.click('#reset')
    page.click('#confirmReset')
    expect(sel('#sync')).to_have_text('En el dispositivo')
    page.reload()
    expect(sel('h1')).to_have_text('Comprueba la escala')
    # Type while the preceding IndexedDB transaction is outstanding. Hold the
    # debounce until we have switched project to test the explicit flush.
    page.evaluate("""async () => {
        const delay = window.setTimeout;
        const transaction = IDBDatabase.prototype.transaction;
        try {
            const committed = new Promise(resolve => {
                IDBDatabase.prototype.transaction = function(...args) {
                    const tx = transaction.apply(this, args);
                    if (args[1] === "readwrite")
                        tx.addEventListener("complete", () => delay(resolve, 0));
                    return tx;
                };
            });
            window.setTimeout = (fn, ms, ...args) => delay(fn, ms === 300 ? 60000 : ms, ...args);
            document.querySelector('[data-mode=parts]').click();
            const note = document.querySelector('#note');
            note.value = 'Pieza A en la esquina';
            note.dispatchEvent(new Event('input'));
            await committed;
        } finally {
            window.setTimeout = delay;
            IDBDatabase.prototype.transaction = transaction;
        }
    }""")
    page.select_option('#project','desk-panel')
    expect(sel('#project')).to_be_enabled()
    page.select_option('#project','modular-camera')
    expect(sel('#note')).to_have_value('Pieza A en la esquina')
    assert not errors,errors
    browser.close()
    server.shutdown()
    print('Browser passed: offline, four projects, readings, drafts, native bridge, reverse order, export, erasure')

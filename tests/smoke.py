"""Browser regression checks for all 156 simulated missions. Run: python tests/smoke.py"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Load local resources in the browser without network access. The sandboxed
# browser has an opaque origin; emulate the Storage interface for this test.
import json
HTML = (ROOT / 'index.html').read_text(encoding='utf-8')
HTML = HTML.replace('<link rel="stylesheet" href="assets/css/styles.css">', '<style>'+ (ROOT/'assets/css/styles.css').read_text(encoding='utf-8') + '</style>')
for name in ('missions','app'):
    HTML=HTML.replace(f'<script src="assets/js/{name}.js"></script>', '<script>'+ (ROOT/f'assets/js/{name}.js').read_text(encoding='utf-8')+'</script>')

def load(page, saved=None):
    storage = '<script>Object.defineProperty(window,"localStorage",{value:(()=>{const data='+json.dumps(saved or {})+';return {getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=String(v),removeItem:k=>delete data[k]}})()});</script>'
    page.set_content(HTML.replace('</head>',storage+'</head>',1))


def run(page, cmd):
    page.evaluate("cmd=>{document.getElementById('cmd').value=cmd;document.getElementById('runBtn').click()}",cmd)


def leave_pager(page):
    if page.evaluate("mode === 'pager'"):
        page.locator('#cmd').press('q')


def nano(page, kind):
    if not page.locator('#nanoOverlay').count():
        return
    if kind in ('grub', 'grub11', 'grubMessages'):
        text = page.locator('#nanoText').input_value()
        if kind in ('grub', 'grub11'):
            import re
            text = re.sub(r'^GRUB_TIMEOUT_STYLE=.*$', 'GRUB_TIMEOUT_STYLE=menu', text, flags=re.M)
            text = re.sub(r'^GRUB_TIMEOUT=.*$', 'GRUB_TIMEOUT='+('11' if kind=='grub11' else '5'), text, flags=re.M)
        else:
            import re
            text = re.sub(r'^GRUB_CMDLINE_LINUX_DEFAULT=.*$', 'GRUB_CMDLINE_LINUX_DEFAULT=""', text, flags=re.M)
        page.locator('#nanoText').fill(text)
        page.locator('#nanoSave').click()
    else:
        page.locator('#nanoCancel').click()


with sync_playwright() as p:
    options = {'headless': True}
    if os.getenv('CHROMIUM_PATH'):
        options['executable_path'] = os.environ['CHROMIUM_PATH']
    browser = p.chromium.launch(**options)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000},reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('dialog', lambda d: d.accept())
    load(page)
    page.wait_for_selector('.mission')
    levels = page.evaluate('levels.map(l => ({title:l.title,tasks:l.tasks}))')
    assert len(levels) == 24 and sum(len(l['tasks']) for l in levels)==156
    # Invalid commands should not complete a mission.
    run(page, 'WHOAMI')
    assert not page.locator('.mission.completed').count()
    page.locator('#freeBtn').click()
    run(page, 'whoami')
    assert page.locator('#statDone').inner_text() == '0 / 156'
    page.locator('#freeBtn').click()
    # Exercise controls, Tab and history, hints and searchable guide.
    page.locator('#cmd').fill('whoam')
    page.locator('#cmd').press('Tab')
    assert page.locator('#cmd').input_value().strip()=='whoami'
    page.get_by_role('button',name='Pista',exact=True).click()
    assert page.locator('.hint').is_visible()
    page.get_by_role('button',name='Ocultar pista',exact=True).click()
    page.get_by_role('button',name='Ver orden',exact=True).click()
    assert page.locator('#cmd').input_value()=='whoami'
    page.locator('#guideBtn').click()
    page.locator('#search').fill('nucleo')
    assert page.locator('.ref').count()>0
    page.locator('#search').fill('zzyyxx')
    assert page.locator('.ref').count()==0
    page.locator('#search').fill('whoami')
    page.locator('.ref').first.click()
    assert page.locator('#cmd').input_value()=='whoami'
    page.locator('#search').fill('')
    page.locator('#backTerminal').click()
    count=0
    for li, lvl in enumerate(levels):
        page.locator('.level').nth(li).evaluate('el=>el.click()')
        for ti, t in enumerate(lvl['tasks']):
            page.locator('.missiontitle').nth(ti).evaluate('el=>el.click()')
            kind=t[4] if len(t)>4 else None
            if kind=='grub' or kind=='grub11' or kind=='grubMessages':
                # No tick just for opening the editor.
                assert not page.locator('.mission').nth(ti).evaluate("el=>el.classList.contains('completed')")
            run(page,t[2])
            nano(page,kind)
            if kind=='ping':
                assert not page.locator('.mission').nth(ti).evaluate("el=>el.classList.contains('completed')")
                page.locator('#stopBtn').click()
            leave_pager(page)
            assert page.locator('.mission').nth(ti).evaluate("el=>el.classList.contains('completed')"),f'{li+1}.{ti+1}: {t[0]} ({t[2]})'
            count+=1
        print(f'{li+1:02d}: {lvl["title"]} — {len(lvl["tasks"])} OK')
    assert count==156 and page.locator('#statDone').inner_text()=='156 / 156'
    assert page.locator('#statLevels').inner_text()=='24 / 24'
    # Persistence, individual reset, completion animation and responsive layout.
    saved = page.evaluate("({'som-linuxlab-v1': localStorage.getItem('som-linuxlab-v1')})")
    page.close()
    page=browser.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('dialog',lambda d:d.accept())
    load(page,saved)
    assert page.locator('#statDone').inner_text()=='156 / 156'
    page.locator('.level').first.click()
    page.get_by_role('button',name='Reiniciar este nivel').click()
    assert page.locator('#statDone').inner_text()=='150 / 156'
    assert not page.locator('.mission.completed').count()
    run(page,'whoami')
    assert page.locator('.mission.completed').count()==1
    page.locator('#cmd').press('ArrowUp')
    assert page.locator('#cmd').input_value()=='whoami'
    page.get_by_role('button',name='Repetir',exact=True).click()
    assert page.locator('#statDone').inner_text()=='150 / 156'
    # All reset clears previous levels. Test GRUB application before saving.
    page.locator('#resetAll').click()
    assert page.locator('#statDone').inner_text()=='0 / 156'
    page.locator('.level').nth(7).click()
    run(page,'sudo update-grub')
    assert not page.locator('.mission').nth(2).evaluate("el=>el.classList.contains('completed')")
    run(page,'nano /etc/default/grub')
    assert not page.locator('#nanoOverlay').count()
    page.locator('#resetAll').click()
    run(page,'whoami');run(page,'cat /etc/hostname');run(page,'pwd')
    page.locator('.missiontitle').nth(3).click()
    page.evaluate('window.scrollTo(0,0)')
    page.screenshot(path=str(ROOT/'tests'/'captura.png'),animations='disabled')
    for width in (390,768,1440):
        page.set_viewport_size({'width':width,'height':1000})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),f'Desbordamiento a {width}px'
    assert not errors, errors
    print('156/156 misiones, persistencia, botones, teclado, modo libre, reset, diseño adaptable: OK. 0 errores JavaScript.')
    browser.close()

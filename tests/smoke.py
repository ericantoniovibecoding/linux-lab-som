"""Browser regression checks for all 156 simulated missions. Run: python tests/smoke.py"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Inline project assets for offline browser tests. External navigation is not required.
import json

def inline_page(name, scripts):
    html = (ROOT / name).read_text(encoding='utf-8')
    import re
    html = re.sub(r'<link rel="stylesheet" href="(assets/css/[^"?]+)(?:\?[^"]*)?">', lambda m: '<style>'+ (ROOT/m.group(1)).read_text(encoding='utf-8') + '</style>', html)
    for script in scripts:
        html = re.sub(r'<script src="assets/js/'+script+r'\.js(?:\?[^"]*)?"></script>', lambda m: '<script>'+ (ROOT/f'assets/js/{script}.js').read_text(encoding='utf-8')+'</script>', html)
    return html

HTML = inline_page('index.html', ('missions', 'app', 'about', 'touch', 'fullscreen', 'guide', 'connection'))
GUIDE = inline_page('guia.html', ('missions', 'guide', 'about', 'connection'))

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
    page.wait_for_selector('.level-card')
    assert page.locator('dialog[open]').count() == 0
    assert page.locator('#homeTitle').inner_text() == 'Elige tu nivel'
    assert page.locator('#continueBtn').inner_text().startswith('Empezar nivel 1')
    assert page.locator('#guideBtn').evaluate('el => getComputedStyle(el).color') == 'rgb(255, 255, 255)'
    assert page.locator('#continueBtn').evaluate('el => getComputedStyle(el).borderRadius') == '4px'
    # Credits are accessible on demand, without altering saved progress.
    assert not page.locator('#aboutDialog').is_visible()
    page.locator('#aboutBtn').click()
    assert page.locator('#aboutDialog').is_visible()
    assert 'Proyecto no oficial de estudio personal.' in page.locator('#aboutDialog').inner_text()
    assert page.locator('#aboutDialog a').count() == 4
    page.keyboard.press('Escape')
    assert not page.locator('#aboutDialog').is_visible()
    page.locator('#aboutBtn').click()
    page.locator('#aboutAccept').click()
    assert not page.locator('#aboutDialog').is_visible()
    assert page.locator('#homeScreen').is_visible()
    assert not page.locator('#practiceScreen').is_visible()
    assert page.locator('.level-card:disabled').count() == 23
    assert page.locator('.level-card').count() == 24
    assert page.locator('#levels').evaluate("(el) => getComputedStyle(el).display") == 'grid'
    for width, height, columns in ((320,568,2),(390,844,2),(844,390,3),(768,1024,3),(1024,768,3),(1440,1000,4)):
        page.set_viewport_size({'width':width,'height':height})
        assert page.locator('#levels').is_visible()
        assert page.locator('#levels').evaluate("(el) => getComputedStyle(el).gridTemplateColumns.split(' ').length") == columns
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    page.set_viewport_size({'width':1440,'height':1000})
    page.evaluate('selectLevel(1)')
    assert page.locator('#homeScreen').is_visible()
    page.locator('#continueBtn').click()
    assert page.locator('#practiceScreen').is_visible()
    assert page.locator('.termcontent').evaluate('el => getComputedStyle(el).backgroundColor') == 'rgb(18, 35, 53)'
    assert not page.locator('#levels').is_visible()
    page.wait_for_selector('.mission')
    # Fullscreen fallback is deterministic in a headless browser.
    page.evaluate("Object.defineProperty(document, 'fullscreenEnabled', {value: false, configurable: true})")
    page.locator('#cmd').fill('whoami')
    page.locator('#fullscreenBtn').click()
    assert page.locator('#fullscreenBtn').get_attribute('aria-pressed') == 'true'
    assert page.locator('#cmd').input_value() == 'whoami'
    assert not page.locator('#tasks').is_visible()
    assert page.locator('#fullscreenMission').is_visible()
    assert page.locator('#fullscreenMissionTitle').inner_text() == 'Averigua tu nombre de usuario.'
    page.locator('#fullscreenHint').click()
    assert page.locator('#fullscreenHintText').is_visible()
    page.locator('#fullscreenHint').click()
    assert not page.locator('#fullscreenHintText').is_visible()
    assert page.locator('#terminalPane').bounding_box()['height'] >= 999
    page.locator('#quickGuide').click()
    assert page.locator('#guideDialog').is_visible()
    page.keyboard.press('Escape')
    assert not page.locator('#guideDialog').is_visible()
    assert page.locator('#fullscreenBtn').get_attribute('aria-pressed') == 'true'
    page.locator('#cmd').press('Escape')
    assert page.locator('#fullscreenBtn').get_attribute('aria-pressed') == 'false'
    assert page.locator('#tasks').is_visible()
    assert not page.locator('#fullscreenMission').is_visible()
    assert page.locator('#cmd').input_value() == 'whoami'
    page.locator('#cmd').fill('')

    levels = page.evaluate('levels.map(l => ({title:l.title,tasks:l.tasks}))')
    assert len(levels) == 24 and sum(len(l['tasks']) for l in levels)==156
    # Invalid commands should not complete a mission.
    run(page, 'WHOAMI')
    assert not page.locator('.mission.completed').count()
    page.locator('#freeBtn').click()
    run(page, 'whoami')
    assert page.locator('#statDone').inner_text() == '0 / 156'
    page.locator('#freeBtn').click()
    assert page.locator('#homeScreen').is_visible()
    page.locator('#continueBtn').click()
    # Exercise controls, Tab and history, hints and searchable guide.
    page.locator('#cmd').fill('whoam')
    page.locator('#cmd').press('Tab')
    assert page.locator('#cmd').input_value().strip()=='whoami'
    page.get_by_role('button',name='Pista',exact=True).click()
    assert page.locator('.missionbody .hint').is_visible()
    page.get_by_role('button',name='Ocultar pista',exact=True).click()
    page.get_by_role('button',name='Ver orden',exact=True).click()
    assert page.locator('#cmd').input_value()=='whoami'
    # The guide must not run a command, change missions or lose a draft.
    page.locator('#guideBtn').click()
    assert page.locator('#guideDialog').is_visible()
    assert page.locator('#guideView').inner_text() == 'Nivel 1 · Primer contacto'
    assert page.locator('#guideDialog a').get_attribute('href') == 'guia.html'
    search_bounds = page.locator('#search').bounding_box()
    assert page.locator('#clearSearch').bounding_box()['height'] == search_bounds['height']
    page.locator('#search').fill('¿Dónde estoy?')
    assert page.locator('.ref code').first.inner_text() == 'pwd'
    assert page.locator('#search').bounding_box()['y'] == search_bounds['y']
    page.locator('#closeGuide').click()
    assert page.locator('#cmd').input_value() == 'whoami'
    page.locator('#cmd').fill('')
    page.keyboard.press('F2')
    page.locator('#search').fill('ver archivos ocultos')
    assert page.locator('.ref code').all_inner_texts()[:2] == ['ls -a', 'ls -la']
    page.locator('.guide-star').first.click()
    page.locator('[data-view="favorites"]').click()
    assert page.locator('.ref code').all_inner_texts() == ['ls -a']
    before = page.locator('#output').inner_text()
    page.locator('.insert-command').click()
    assert not page.locator('#guideDialog').is_visible()
    assert page.locator('#cmd').input_value() == 'ls -a'
    assert page.locator('#output').inner_text() == before
    assert page.evaluate('task === 0 && !freeMode')
    page.locator('#cmd').fill('')
    page.locator('#quickGuide').click()
    page.locator('[data-view="recent"]').click()
    assert page.locator('.ref code').first.inner_text() == 'ls -a'
    page.locator('#search').fill('quién soy')
    page.locator('#search').press('ArrowDown')
    page.keyboard.press('Enter')
    assert page.locator('#cmd').input_value() == 'whoami'
    # The standalone guide exposes all 128 references in short pages.
    guide = browser.new_page(viewport={'width': 1440, 'height': 1000},reduced_motion='reduce')
    guide.on('pageerror', lambda error: errors.append(str(error)))
    clipboard = '<script>Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copiedCommand=text}}});</script>'
    guide.set_content(GUIDE.replace('</head>',clipboard+'</head>',1))
    guide.wait_for_selector('.ref')
    assert guide.locator('#categoryList button').count() == 10
    total_refs = 0
    for category in guide.locator('#categoryList button').all():
        category.click()
        while True:
            rows = guide.locator('.ref').count()
            assert 0 < rows <= 6
            total_refs += rows
            if guide.locator('#guideNext').is_disabled():
                break
            guide.locator('#guideNext').click()
    assert total_refs == 128
    guide.locator('#clearSearch').click()
    for width in (320, 390, 768, 1440):
        guide.set_viewport_size({'width':width,'height':1000})
        assert guide.locator('#commandGuide').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    guide.locator('#aboutBtn').click()
    assert guide.locator('#aboutDialog').is_visible()
    guide.locator('#aboutClose').click()
    assert not guide.locator('#aboutDialog').is_visible()
    guide.locator('#search').fill('nucleo')
    assert guide.locator('.ref').count()>0
    guide.locator('#search').fill('zzyyxx')
    assert guide.locator('.ref').count()==0
    assert 'No se encontraron comandos' in guide.locator('#refs').inner_text()
    guide.locator('#search').fill('whoami')
    guide.get_by_role('button', name='Copiar whoami', exact=True).first.click()
    assert guide.locator('#copyStatus').inner_text() == 'Copiado: whoami'
    assert guide.evaluate('window.copiedCommand') == 'whoami'
    guide.locator('#clearSearch').click()
    guide.locator('[data-view="recent"]').click()
    assert guide.locator('.ref code').first.inner_text() == 'whoami'
    guide.locator('[data-view="Navegación"]').click()
    assert guide.locator('.ref').count() == 6
    guide.locator('#guideNext').click()
    assert guide.locator('.ref').count() == 2
    for width in (390, 768, 1440):
        guide.set_viewport_size({'width':width,'height':1000})
        assert guide.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    guide.close()
    page.bring_to_front()
    assert page.locator('#cmd').input_value() == 'whoami'
    assert page.locator('#statDone').inner_text() == '0 / 156'
    count=0
    for li, lvl in enumerate(levels):
        assert page.evaluate('level') == li
        assert page.locator('#practiceScreen').is_visible()
        if li < 23:
            assert page.locator('.level-card').nth(li+1).is_disabled()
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
        assert page.locator('#nextLevelBtn').is_visible()
        if li < 23:
            assert page.locator('.level-card').nth(li+1).is_enabled()
        print(f'{li+1:02d}: {lvl["title"]} — {len(lvl["tasks"])} OK', flush=True)
        page.locator('#nextLevelBtn').click()
    assert count==156 and page.locator('#statDone').inner_text()=='156 / 156'
    assert page.locator('#statLevels').inner_text()=='24 / 24'
    # Persistence, individual reset, completion and responsive layout.
    saved = page.evaluate("({'som-linuxlab-v1': localStorage.getItem('som-linuxlab-v1'), 'som-linuxlab-unlocked-v6': localStorage.getItem('som-linuxlab-unlocked-v6')})")
    page.close()
    page=browser.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('dialog',lambda d:d.accept())
    load(page,saved)
    assert page.locator('dialog[open]').count() == 0
    assert page.locator('#continueBtn').inner_text().startswith('Repasar niveles')
    assert page.locator('#statDone').inner_text()=='156 / 156'
    assert page.locator('#homeScreen').is_visible()
    assert page.locator('.level-card:disabled').count() == 0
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
    assert page.locator('.level-card:disabled').count() == 23
    page.locator('#continueBtn').click()
    # The GRUB command cannot award a task before the required settings are saved.
    page.evaluate('level=7; resetMachine(); render()')
    run(page,'sudo update-grub')
    assert not page.locator('.mission').nth(2).evaluate("el=>el.classList.contains('completed')")
    run(page,'nano /etc/default/grub')
    assert not page.locator('#nanoOverlay').count()
    page.locator('#resetAll').click()
    page.locator('#continueBtn').click()
    run(page,'whoami');run(page,'cat /etc/hostname');run(page,'pwd')
    page.locator('.missiontitle').nth(3).click()
    page.evaluate('window.scrollTo(0,0)')
    page.screenshot(path=str(ROOT/'tests'/'captura.png'),animations='disabled')
    for width in (320,390,768,1440):
        page.set_viewport_size({'width':width,'height':1000})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),f'Desbordamiento a {width}px'
    page.locator('#homeBtn').click()
    assert page.locator('#homeScreen').is_visible()
    assert page.locator('.level-card:disabled').count() == 23
    for width in (390,768,1440):
        page.set_viewport_size({'width':width,'height':1000})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),f'Inicio: desbordamiento a {width}px'
    page.screenshot(path=str(ROOT/'tests'/'inicio.png'),animations='disabled')
    # Returning users also land on the level grid, with their progress intact.
    mobile = browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    mobile.on('pageerror', lambda error: errors.append(str(error)))
    load(mobile, {'som-linuxlab-v1': json.dumps({'0:0': True})})
    assert mobile.locator('dialog[open]').count() == 0
    assert mobile.locator('#levels').is_visible()
    assert mobile.locator('#statDone').inner_text() == '1 / 156'
    assert mobile.locator('#continueBtn').inner_text().startswith('Continuar nivel 1')
    mobile.locator('#continueBtn').click()
    assert mobile.locator('#practiceScreen').is_visible()
    assert mobile.locator('#touchMission').inner_text() == levels[0]['tasks'][1][0]
    assert mobile.locator('#terminalPane').is_visible()
    assert not mobile.locator('#tasks').is_visible()
    mobile.locator('#missionsTab').click()
    assert mobile.locator('#tasks').is_visible()
    assert not mobile.locator('#terminalPane').is_visible()
    mobile.locator('#touchGuide').click()
    assert mobile.locator('#guideDialog').is_visible()
    assert mobile.locator('#guideDialog').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    assert mobile.locator('#clearSearch').bounding_box()['height'] == mobile.locator('#search').bounding_box()['height']
    mobile.locator('#categories summary').click()
    mobile.locator('[data-view="Navegación"]').click()
    mobile.get_by_role('button', name='Insertar pwd', exact=True).click()
    assert mobile.locator('#terminalPane').is_visible()
    assert mobile.locator('#cmd').input_value() == 'pwd'
    assert mobile.locator('#statDone').inner_text() == '1 / 156'
    mobile.locator('#cmd').fill('')
    mobile.evaluate("Object.defineProperty(document, 'fullscreenEnabled', {value: false, configurable: true})")
    mobile.locator('#fullscreenBtn').click()
    assert mobile.locator('#fullscreenBtn').get_attribute('aria-pressed') == 'true'
    assert mobile.locator('#touchKeys').is_visible()
    assert mobile.locator('#fullscreenMissionTitle').inner_text() == levels[0]['tasks'][1][0]
    run(mobile, 'cat /etc/hostname')
    mobile.locator('#fullscreenNext').wait_for(state='visible')
    assert mobile.locator('#fullscreenCount').inner_text().startswith('2 / ')
    mobile.locator('#fullscreenNext').click()
    assert mobile.locator('#fullscreenMissionTitle').inner_text() == levels[0]['tasks'][2][0]
    assert mobile.locator('#runBtn').is_visible()
    assert not mobile.locator('#touchNav').is_visible()
    assert mobile.locator('#terminalPane').bounding_box()['height'] >= 843
    mobile.locator('#cmd').fill('whoam')
    mobile.locator('#touchKeys button[data-key="Tab"]').click()
    assert mobile.locator('#cmd').input_value().strip() == 'whoami'
    mobile.locator('#fullscreenBtn').click()
    assert mobile.locator('#fullscreenBtn').get_attribute('aria-pressed') == 'false'
    assert mobile.locator('#touchNav').is_visible()
    mobile.locator('#cmd').fill('whoam')
    mobile.locator('#touchKeys button[data-key="Tab"]').click()
    assert mobile.locator('#cmd').input_value().strip() == 'whoami'
    mobile.locator('#cmd').fill('')
    mobile.locator('#touchKeys button[data-key="$"]').click()
    assert mobile.locator('#cmd').input_value() == '$'
    mobile.locator('#touchHome').click()
    assert mobile.locator('#homeScreen').is_visible()
    assert mobile.locator('#statDone').inner_text() == '2 / 156'
    mobile.close()
    free = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    free.on('pageerror', lambda error: errors.append(str(error)))
    load(free)
    free.locator('#touchGuide').click()
    free.get_by_role('button', name='Insertar whoami', exact=True).click()
    assert free.locator('#terminalPane').is_visible()
    assert free.evaluate('freeMode')
    assert free.locator('#cmd').input_value() == 'whoami'
    run(free, 'whoami')
    assert free.locator('#statDone').inner_text() == '0 / 156'
    free.close()
    assert not errors, errors
    print('156/156 misiones, persistencia, botones, teclado, modo libre, reset, diseño adaptable: OK. 0 errores JavaScript.')
    browser.close()

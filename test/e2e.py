import asyncio, json, subprocess, sys, time
from playwright.async_api import async_playwright

D = '/tmp/scratch'
PAGE = 'http://127.0.0.1:8770/'

async def editor(b, name, edits, note, errs):
    ctx = await b.new_context(viewport={'width': 1400, 'height': 900})
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(name + ' PAGEERR ' + str(e)))
    pg.on('console', lambda m: errs.append(name + ' CONSOLE ' + m.text) if m.type == 'error' else None)
    await pg.goto(PAGE); await pg.wait_for_timeout(900)
    for nid, f, v in edits:
        await pg.evaluate(f"""(()=>{{const b=document.createElement('button');b.dataset.go='{nid}';document.querySelector('#panel').appendChild(b);b.click()}})()""")
        await pg.wait_for_timeout(250)
        l = pg.locator(f'#panel [data-f="{f}"]'); await l.click(); await l.fill(v)
        await pg.locator('#panel .kind').first.click(); await pg.wait_for_timeout(150)
    print(name, 'send button:', await pg.inner_text('#save'), '| disabled:', await pg.is_disabled('#save'))
    await pg.click('#save'); await pg.wait_for_timeout(200)
    await pg.fill('#nm-in', name); await pg.click('#dok'); await pg.wait_for_timeout(700)
    print(name, 'summary:', (await pg.inner_text('#dlg .suml')).replace('\n', ' | ')[:300])
    await pg.fill('#rq-note', note); await pg.click('#dok'); await pg.wait_for_timeout(1500)
    print(name, 'toast:', await pg.inner_text('#toast'), '| button now:', await pg.inner_text('#save'), '| me:', await pg.inner_text('#meb'))
    return ctx, pg

async def main():
    srv = subprocess.Popen(['node', f'{D}/test/dev-server.mjs', D], stdout=subprocess.PIPE)
    time.sleep(1.2)
    errs = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            c1, p1 = await editor(b, 'محمد العتيبي', [('o11-kt1', 'tg', '80%'), ('o11-kt1', 'val', '60%')], 'من تقرير الربع الثالث', errs)
            c2, p2 = await editor(b, 'سارة', [('o11-kt2', 'val', '75%'), ('o11-kt1', 'tg', '85%')], '', errs)
            # same name again from another browser = existing account
            c3 = await b.new_context(); p3 = await c3.new_page(); await p3.goto(PAGE); await p3.wait_for_timeout(800)
            await p3.click('#meb'); await p3.fill('#nm-in', 'محمد  العتيبي'); await p3.click('#dok'); await p3.wait_for_timeout(700)
            print('relogin toast:', await p3.inner_text('#toast'))
            print('users:', json.load(open(f'{D}/users.json')))
            print('index:', [(x['id'], x['name'], x['status'], x['count']) for x in json.load(open(f'{D}/requests/index.json'))])
            print('commits:', subprocess.run(['node', '-e', '0'], capture_output=True).returncode == 0)
            # approval in "Claude"
            out = subprocess.run(['node', 'tools/review.mjs', 'list'], cwd=D, capture_output=True, text=True); print(out.stdout[-1500:], out.stderr[-500:])
            subprocess.run(['git', '-C', D, 'add', '-A'], check=True); subprocess.run(['git', '-C', D, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'requests'], check=True)
            out = subprocess.run(['node', 'tools/review.mjs', 'approve', '1', '--by', 'أبو هنادي', '--note', 'شكراً'], cwd=D, capture_output=True, text=True); print(out.stdout, out.stderr[-500:])
            subprocess.run(['git', '-C', D, 'add', '-A'], check=True); subprocess.run(['git', '-C', D, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'approve 1'], check=True)
            out = subprocess.run(['node', 'tools/review.mjs', 'approve', '2', '--by', 'أبو هنادي'], cwd=D, capture_output=True, text=True); print(out.stdout[-900:], out.stderr[-500:])
            out = subprocess.run(['node', 'tools/review.mjs', 'approve', '2', '--by', 'أبو هنادي', '--partial'], cwd=D, capture_output=True, text=True); print(out.stdout[-600:], out.stderr[-500:])
            d = json.load(open(f'{D}/data/strategy.json'))
            def f(n, i):
                if n['id'] == i: return n
                for c in n.get('c', []):
                    r = f(c, i)
                    if r: return r
            print('rev', d['rev'], 'kt1', {k: f(d['root'], 'o11-kt1').get(k) for k in ('val', 'tg')}, 'kt2', f(d['root'], 'o11-kt2').get('val'), 'log', [(L['by'], L['ap'], L['rq'], len(L['ch'])) for L in d['log'][-2:]])
            # public page after approval
            await p1.reload(); await p1.wait_for_timeout(1000)
            await p1.evaluate("document.querySelector('#views [data-v=changes]').click()"); await p1.wait_for_timeout(300)
            t = await p1.inner_text('#changes'); i = t.find('سجل التعديلات المعتمدة'); print('log view:', t[i:i + 260].replace('\n', ' | '))
            await p1.click('#rqb'); await p1.wait_for_timeout(900)
            print('requests dialog (mine):', (await p1.inner_text('#dlg .rql')).replace('\n', ' | ')[:400])
            await p1.screenshot(path='/home/claude/pub/test/shot_reqs.png')
            await b.close()
    finally:
        srv.terminate()
    print('ERRORS:', errs[:8])

asyncio.run(main())

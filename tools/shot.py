import asyncio,sys,json
from playwright.async_api import async_playwright
# usage: shot.py name w h night(0/1) [js actions...]
async def main():
    name,w,h,night=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]=='1'
    acts=sys.argv[5:]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=float(__import__('os').environ.get('DSF','1')))
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file://'+__import__('os').path.abspath(__import__('os').environ.get('PAGE','index.html')))
        await pg.wait_for_function('document.getElementById("stage").classList.contains("ready")||document.getElementById("stage").classList.contains("nogl")',timeout=60000)
        await pg.evaluate(f'window.__town&&window.__town.setNight({"true" if night else "false"})')
        await pg.wait_for_timeout(2500)
        i=0
        for a in acts:
            if a.startswith('wait'): await pg.wait_for_timeout(int(a[4:]))
            elif a=='shot': await pg.screenshot(path=f'{name}_{i}.png'); i+=1
            else: await pg.evaluate(a)
        if not acts: await pg.screenshot(path=f'{name}.png')
        print(name,errs[:5])
        await b.close()
asyncio.run(main())

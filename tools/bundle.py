"""Inline the scripts into dist/fernando-town.html and ship the photos, logos and CV next to it in dist/assets/."""
import pathlib,shutil,sys
root=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'tools'))
import media

h=(root/'index.html').read_text(encoding='utf-8')
for f in ['base.css','town.css','page.css']:
    tag=f'<link rel="stylesheet" href="{f}">'
    assert tag in h, f'missing {tag}'
    h=h.replace(tag,'<style>'+(root/f).read_text(encoding='utf-8')+'</style>')
for f in ['engine.js','kit.js','content.js','page.js','town.js']:
    tag=f'<script src="{f}"></script>'
    assert tag in h, f'missing {tag}'
    h=h.replace(tag,'<script>'+(root/f).read_text(encoding='utf-8')+'</script>')
dist=root/'dist';dist.mkdir(exist_ok=True)
(dist/'fernando-town.html').write_text(h,encoding='utf-8')
web=media.run()
shutil.rmtree(dist/'assets',ignore_errors=True)
shutil.copytree(web,dist/'assets'/'web')
shutil.copyfile(root/'assets'/'Fernando_Santos_CV.pdf',dist/'assets'/'Fernando_Santos_CV.pdf')
print('wrote dist/fernando-town.html and dist/assets/')

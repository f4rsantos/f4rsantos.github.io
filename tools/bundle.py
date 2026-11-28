"""Inline the scripts into dist/fernando-town.html and ship the photos, logos and CV next to it in dist/assets/."""
import pathlib,re,shutil,sys
root=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'tools'))
import media

h=(root/'index.html').read_text(encoding='utf-8')
for f in ['base.css','town.css','page.css']:
    pat=re.compile(r'<link rel="stylesheet" href="'+re.escape(f)+r'(\?v=\w+)?">')
    assert pat.search(h), f'missing {f}'
    h=pat.sub(lambda m:'<style>'+(root/f).read_text(encoding='utf-8')+'</style>',h)
for f in ['engine.js','kit.js','content.js','page.js','town.js']:
    pat=re.compile(r'<script src="'+re.escape(f)+r'(\?v=\w+)?"></script>')
    assert pat.search(h), f'missing {f}'
    h=pat.sub(lambda m:'<script>'+(root/f).read_text(encoding='utf-8')+'</script>',h)
dist=root/'dist';dist.mkdir(exist_ok=True)
(dist/'fernando-town.html').write_text(h,encoding='utf-8')
web=media.run()
shutil.rmtree(dist/'assets',ignore_errors=True)
shutil.copytree(web,dist/'assets'/'web')
shutil.copyfile(root/'assets'/'Fernando_Santos_CV.pdf',dist/'assets'/'Fernando_Santos_CV.pdf')
print('wrote dist/fernando-town.html and dist/assets/')

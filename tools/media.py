"""Compress the originals in assets/ into assets/web/ (WebP, max 1600px). Both folders stay local."""
import pathlib,shutil,re
from PIL import Image
root=pathlib.Path(__file__).resolve().parent.parent
src=root/'assets';out=src/'web'

JOBS=[('ATC Hackathon.jpeg','atc.webp',1600,None),('TEDxAveiro group photo.jpg','tedx.webp',1600,None),('ICMCIS.png','icmcis.webp',1600,None),('PyCon.png','pycon.webp',1600,None),
 # the collage screenshot: only Fernando's panel, until the original photo arrives
 ('PitchYourThing.png','pitch.webp',1600,(34,190,252,562)),
 ('OrganizerScreenshot.png','organizer.webp',540,None),('BeefUpScreenshot.png','beefup.webp',540,None),
 ('logos/Organizer.png','logo-organizer.webp',192,None),('logos/AdOmnia.png','logo-adomnia.webp',192,None),('logos/AdAstra.png','logo-adastra.webp',192,None),('logos/it.png','logo-it.webp',192,None)]
COPY=[('logos/BeefUp.png','logo-beefup.png'),('logos/pycon.svg','logo-pycon.svg'),('logos/ua.svg','logo-ua.svg')]

def run():
    out.mkdir(exist_ok=True)
    for name,dst,mx,box in JOBS:
        im=Image.open(src/name)
        im=im.convert('RGBA' if im.mode in('RGBA','LA','P') else 'RGB')
        if box: im=im.crop(box)
        im.thumbnail((mx,mx*3),Image.LANCZOS)
        im.save(out/dst,'WEBP',quality=80,method=6)
    for name,dst in COPY: shutil.copyfile(src/name,out/dst)
    d=re.search(r'<path[^>]*\sd="([^"]+)"',(src/'logos'/'logo_origami_signature.svg').read_text(encoding='utf-8')).group(1)
    (out/'logo-origami.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 4.5 76 74"><path fill="#fff" stroke="#fff" stroke-width=".5" stroke-linejoin="round" d="{d}"/></svg>',encoding='utf-8')
    d=re.search(r'<path class="fil1" d="([^"]+)"',(src/'logos'/'tedx-aveiro.svg').read_text(encoding='utf-8')).group(1)
    (out/'logo-tedx.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2907 847"><path fill="#E62B1E" d="{d}"/></svg>',encoding='utf-8')
    return out

if __name__=='__main__':
    run();print('wrote',sorted(p.name for p in out.iterdir()))
